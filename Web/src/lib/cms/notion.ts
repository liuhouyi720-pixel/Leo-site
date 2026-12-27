import 'server-only';
import {
  Client,
  isFullBlock,
  isFullPage,
  iteratePaginatedAPI,
  type BlockObjectResponse,
  type RichTextItemResponse,
} from '@notionhq/client';
import { CmsError, digest, pageId, required, type Snapshot, type Version } from './model';
import type { Draft, Placement } from '../photo';
import {
  checkPlacements,
  mediaRevision,
  mediaText,
  placements,
  readPlacements,
} from './placements';
import { inventory } from './storage';
import { uploadImage } from './images';

function client() {
  return new Client({
    auth: required('NOTION_TOKEN'),
    retry: { maxRetries: 3 },
    logger: () => {},
    fetch: (url, init) => fetch(url, { ...init, cache: 'no-store' }),
  });
}

async function authorizedPage(id: string, notion: Client) {
  const page = await notion.pages.retrieve({ page_id: pageId(id) });
  if (!isFullPage(page) || page.in_trash || page.archived || page.parent.type !== 'data_source_id')
    throw new CmsError('Entry unavailable.');
  const source = pageId(page.parent.data_source_id);
  const articles = pageId(required('NOTION_ARTICLES_ID'));
  const photos = pageId(required('NOTION_GALLERY_ID'));
  if (articles === photos || (source !== articles && source !== photos))
    throw new CmsError('Entry outside the configured data sources.');
  const kind: Snapshot['kind'] = source === articles ? 'article' : 'gallery';
  return { page, kind };
}

const plain = (items: RichTextItemResponse[]) =>
  items
    .map((item) => item.plain_text)
    .join('')
    .trim();
const escape = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export function rich(items: RichTextItemResponse[]) {
  return items
    .map(({ plain_text, annotations: a, href }) => {
      let text = escape(plain_text).replaceAll('\n', '<br>');
      if (a.code) text = '<code>' + text + '</code>';
      if (a.bold) text = '<strong>' + text + '</strong>';
      if (a.italic) text = '<em>' + text + '</em>';
      if (a.underline) text = '<u>' + text + '</u>';
      if (a.strikethrough) text = '<s>' + text + '</s>';
      if (href && /^(https?:\/\/|mailto:)/i.test(href))
        text = '<a href="' + escape(href) + '">' + text + '</a>';
      return text;
    })
    .join('');
}

export async function listDrafts() {
  const notion = client();
  const drafts: Draft[] = [];
  for (const kind of ['article', 'gallery'] as const) {
    const source = pageId(
      required(kind === 'article' ? 'NOTION_ARTICLES_ID' : 'NOTION_GALLERY_ID'),
    );
    for await (const page of iteratePaginatedAPI(notion.dataSources.query, {
      data_source_id: source,
      sorts: [{ timestamp: 'last_edited_time', direction: 'descending' }],
    })) {
      if (
        !isFullPage(page) ||
        page.in_trash ||
        page.archived ||
        page.parent.type !== 'data_source_id' ||
        pageId(page.parent.data_source_id) !== source
      )
        continue;
      const { Title, Status } = page.properties;
      drafts.push({
        id: pageId(page.id),
        kind,
        title: (Title?.type === 'title' && plain(Title.title)) || 'Untitled',
        published: Status?.type === 'select' && Status.select?.name === 'Published',
      });
    }
  }
  return drafts;
}

export async function draftMedia(id: string) {
  const { page, kind } = await authorizedPage(id, client());
  const items = readPlacements(page, kind);
  return { items, revision: mediaRevision(items), configured: Boolean(page.properties.Media) };
}

export async function saveMedia(id: string, input: unknown, revision: string) {
  const notion = client();
  const { page, kind } = await authorizedPage(id, notion);
  if (!page.properties.Media) throw new CmsError('Add a Text property named Media in Notion.');
  const items = placements(input, kind);
  const current = mediaRevision(readPlacements(page, kind));
  const next = mediaRevision(items);
  if (current === next) return { revision: next };
  if (current !== revision) throw new CmsError('Photos changed elsewhere. Reload before saving.');
  await checkPlacements(items);
  await notion.pages.update({
    page_id: id,
    properties: { Media: { rich_text: mediaText(items) } },
  });
  return { revision: next };
}

export async function review(id: string, existing?: Version) {
  const notion = client();
  const { page, kind } = await authorizedPage(id, notion);
  if (existing && existing.kind !== kind) throw new CmsError('Restore the original data source.');
  const { Title, Slug, Category, Summary, Date: dateProp, Cover, Status } = page.properties;
  const title = Title?.type === 'title' ? plain(Title.title) : '';
  if (
    !title ||
    title.length > 180 ||
    Status?.type !== 'select' ||
    dateProp?.type !== 'date' ||
    Slug?.type !== 'rich_text' ||
    Summary?.type !== 'rich_text' ||
    Cover?.type !== 'files' ||
    Category?.type !== 'select'
  )
    throw new CmsError('Check the CMS property names, types and title (1–180 characters).');
  const generated = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 70)
    .replace(/^-|-$/g, '');
  const slug =
    plain(Slug.rich_text) || existing?.slug || (generated || 'post') + '-' + id.slice(0, 8);
  if (
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
    slug.length > 100 ||
    (existing && existing.slug !== slug)
  )
    throw new CmsError(
      'Use lowercase letters, numbers and single hyphens. Published slugs are fixed.',
    );
  const date =
    dateProp.date?.start.slice(0, 10) || existing?.date || new Date().toISOString().slice(0, 10);
  if (new Date(date).toISOString().slice(0, 10) !== date)
    throw new CmsError('Check the publication date.');
  const snapshot: Snapshot = {
    kind,
    slug,
    title,
    date,
    category: Category.select?.name || '',
    summary: plain(Summary.rich_text),
    photos: [],
    html: '',
  };
  if (snapshot.summary.length > 600) throw new CmsError('Keep Summary below 600 characters.');
  const store = await inventory();
  const managed = readPlacements(page, kind);
  await checkPlacements(managed);
  let imageCount = managed.length;
  const cover = managed.find((item) => item.cover);
  const inline = managed.filter((item) => !item.cover);
  const inserted = new Set<number>();
  function mobilePhoto({ hash, caption }: Placement) {
    const key = hash + '.jpg';
    snapshot.photos.push({ hash: key, caption });
    return (
      '<figure><img src="/media/' +
      key +
      '" alt="' +
      escape(caption || title) +
      '">' +
      (caption ? '<figcaption>' + escape(caption) + '</figcaption>' : '') +
      '</figure>'
    );
  }
  if (cover) mobilePhoto(cover);
  async function photo(file: { type?: string; file?: { url: string } }, caption: string) {
    if (file.type !== 'file' || !file.file)
      throw new CmsError('Upload photos to Notion instead of embedding external links.');
    if (++imageCount > 10) throw new CmsError('Use up to ten photos per entry.');
    const hash = await uploadImage(file.file.url, store);
    if (!snapshot.photos.some((item) => item.hash === hash))
      snapshot.photos.push({ hash, caption });
    const src = '/media/' + hash;
    return (
      '<figure><img src="' +
      src +
      '" srcset="' +
      src +
      '?size=640 640w, ' +
      src +
      ' 1920w" sizes="(max-width:640px) 100vw, 65vw" alt="' +
      escape(caption || title) +
      '">' +
      (caption ? '<figcaption>' + escape(caption) + '</figcaption>' : '') +
      '</figure>'
    );
  }
  if (kind === 'article' && Cover.files.length > 1) throw new CmsError('Choose one cover photo.');
  if (!cover) for (const file of Cover.files) await photo(file, '');

  let count = 0;
  async function children(parent: string, depth = 0): Promise<string> {
    if (depth > 8) throw new CmsError('Use fewer nested blocks.');
    let html = '',
      list = '';
    for await (const block of iteratePaginatedAPI(notion.blocks.children.list, {
      block_id: parent,
      page_size: 100,
    })) {
      if (!isFullBlock(block) || ++count > 500)
        throw new CmsError('Incomplete page or more than 500 blocks.');
      const tag =
        block.type === 'bulleted_list_item'
          ? 'ul'
          : block.type === 'numbered_list_item'
            ? 'ol'
            : '';
      if (list !== tag) {
        if (list) html += '</' + list + '>';
        if (tag) html += '<' + tag + '>';
        list = tag;
      }
      html += await render(block, depth);
    }
    return html + (list ? '</' + list + '>' : '');
  }

  async function render(b: BlockObjectResponse, depth: number): Promise<string> {
    const nested = () => (b.has_children ? children(b.id, depth + 1) : '');
    if (b.type === 'image') return photo(b.image, plain(b.image.caption));
    if (kind === 'gallery') {
      if (b.type === 'paragraph' && !b.has_children) {
        const text = plain(b.paragraph.rich_text);
        snapshot.summary = [snapshot.summary, text].filter(Boolean).join('\n');
        return '';
      }
      throw new CmsError('Gallery entries accept photos and plain caption paragraphs.');
    }
    if (managed.length && b.type === 'paragraph' && !b.has_children) {
      const marker = /^\[\[photo:(\d+)\]\]$/.exec(plain(b.paragraph.rich_text));
      if (marker) {
        const index = Number(marker[1]) - 1;
        if (!inline[index] || inserted.has(index))
          throw new CmsError('Check inline photo numbers in Notion.');
        inserted.add(index);
        return mobilePhoto(inline[index]);
      }
    }
    switch (b.type) {
      case 'paragraph':
        return '<p>' + rich(b.paragraph.rich_text) + '</p>' + (await nested());
      case 'heading_1':
        return '<h2>' + rich(b.heading_1.rich_text) + '</h2>' + (await nested());
      case 'heading_2':
        return '<h3>' + rich(b.heading_2.rich_text) + '</h3>' + (await nested());
      case 'heading_3':
        return '<h4>' + rich(b.heading_3.rich_text) + '</h4>' + (await nested());
      case 'quote':
        return '<blockquote>' + rich(b.quote.rich_text) + (await nested()) + '</blockquote>';
      case 'numbered_list_item':
      case 'bulleted_list_item':
        return (
          '<li>' +
          rich(
            (b.type === 'numbered_list_item' ? b.numbered_list_item : b.bulleted_list_item)
              .rich_text,
          ) +
          (await nested()) +
          '</li>'
        );
      case 'code':
        return (
          '<pre><code>' +
          escape(b.code.rich_text.map((t) => t.plain_text).join('')) +
          '</code></pre>'
        );
      case 'divider':
        return '<hr>';
      case 'table':
        return (
          '<div class="cms-table"><table><tbody>' + (await nested()) + '</tbody></table></div>'
        );
      case 'table_row':
        return (
          '<tr>' + b.table_row.cells.map((cell) => '<td>' + rich(cell) + '</td>').join('') + '</tr>'
        );
      default:
        throw new CmsError('Unsupported block: ' + b.type + '. Convert it to text or an image.');
    }
  }
  snapshot.html = await children(id);
  inline.forEach((item, index) => {
    if (inserted.has(index)) return;
    const figure = mobilePhoto(item);
    if (kind === 'article') snapshot.html += figure;
  });
  if (kind === 'gallery' && snapshot.summary.length > 1500)
    throw new CmsError('Shorten the gallery caption to 1500 characters.');
  if (kind === 'gallery' && !snapshot.photos.length) throw new CmsError('Upload a photo first.');
  if (!snapshot.photos.length && !snapshot.html.replace(/<[^>]+>/g, '').trim() && !snapshot.summary)
    throw new CmsError('Add some text or a photo.');
  const json = JSON.stringify(snapshot);
  if (Buffer.byteLength(json) > 300_000)
    throw new CmsError('Entry exceeds 300 KB of formatted text.');
  const { page: latest } = await authorizedPage(id, notion);
  if (latest.last_edited_time !== page.last_edited_time)
    throw new CmsError('Edited during review. Refresh to check the latest version.');
  const revision = digest(json);
  const { html, ...metadata } = snapshot;
  return {
    version: { ...metadata, revision },
    editedAt: latest.last_edited_time,
    html,
    persist: () => store('cms/posts/' + revision + '.json', json, 'application/json'),
  };
}

// Check permissions and the source before changing the live catalog, even for
// rollback and unpublish. Only send the patch once the catalog write succeeds.
export async function preparePublicationSync(
  id: string,
  version: Version,
  live: boolean,
  reviewedAt?: string,
) {
  const notion = client();
  const { page, kind } = await authorizedPage(id, notion);
  if (kind !== version.kind) throw new CmsError('The entry moved. Refresh.');
  if (reviewedAt && page.last_edited_time !== reviewedAt)
    throw new CmsError('Draft changed. Refresh and review before publishing.');
  const { Slug, Date: date, Status } = page.properties;
  if (Status?.type !== 'select' || date?.type !== 'date' || Slug?.type !== 'rich_text')
    throw new CmsError('Check the Status, Date and Slug properties in Notion.');

  // Keep the first publication day when taking a page offline. Restoring a
  // snapshot also restores its date, even if a later edition used another day.
  const properties = {
    Status: { select: { name: live ? 'Published' : 'Draft' } },
    ...(live && !plain(Slug.rich_text)
      ? { Slug: { rich_text: [{ text: { content: version.slug } }] } }
      : {}),
    ...(live && date.date?.start.slice(0, 10) !== version.date
      ? { Date: { date: { start: version.date } } }
      : {}),
  };
  return () => notion.pages.update({ page_id: id, properties });
}
