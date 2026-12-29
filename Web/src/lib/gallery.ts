import 'server-only';
import { parse } from 'node-html-parser';
import { gallery, publicVersions, type Catalog } from './cms/model';
import { publicCatalog } from './cms/storage';
import { legacyArticles, legacyGallery, normalizeAssetUrl } from './content';
import { renderMarkdownFile } from './markdown';
import type { ArticleItem, GalleryPhoto, GallerySource } from './types';

function articleSource(id: string, title: string, summary: string): GallerySource {
  return { label: title, href: '/article/' + encodeURIComponent(id), summary };
}

// Curated photos own the caption and layout. Each article using the same image
// contributes a link, even when the image is also in a project or another essay.
function combine(photos: GalleryPhoto[], illustrations: GalleryPhoto[]): GalleryPhoto[] {
  const bySrc = new Map<string, GalleryPhoto>();
  for (const photo of [...photos, ...illustrations]) {
    const existing = bySrc.get(photo.src);
    if (!existing) {
      bySrc.set(photo.src, photo);
      continue;
    }
    existing.caption ||= photo.caption;
    for (const source of photo.sources ?? []) {
      const sources = (existing.sources ??= []);
      if (!sources.some((item) => item.href === source.href)) sources.push(source);
    }
  }
  return [...bySrc.values()];
}

export function publishedGallery(catalog: Catalog) {
  const albums = publicVersions(catalog, 'gallery').flatMap(gallery);
  const illustrations = publicVersions(catalog, 'article').flatMap((version) => {
    const source = articleSource(version.slug, version.title, version.summary);
    return version.photos.map(({ hash, caption }) => ({
      src: '/media/' + hash,
      title: version.title,
      alt: caption || version.title,
      caption,
      sources: [source],
    }));
  });
  return combine(albums, illustrations);
}

async function articlePhotos(article: ArticleItem) {
  const photos = new Map<string, GalleryPhoto>();
  const source = articleSource(article.id, article.title, article.summary);
  function add(src: string, alt?: string, caption?: string, clockwise = false, link = source) {
    const path = normalizeAssetUrl(src);
    if (!path.startsWith('/') || path.startsWith('//') || photos.has(path)) return;
    photos.set(path, {
      src: path,
      title: link.label,
      alt: alt || link.label,
      caption,
      clockwise,
      sources: [link],
    });
  }
  add(article.imageUrl, article.imageAlt, article.imageCaption);
  const files = new Map([[article.markdownFile, source]]);
  for (const [lang, translation] of Object.entries(article.translations ?? {})) {
    if (files.has(translation.markdownFile)) continue;
    files.set(translation.markdownFile, {
      label: translation.title,
      summary: translation.summary,
      href: source.href + '?lang=' + encodeURIComponent(lang),
    });
  }
  for (const [file, link] of files) {
    // A missing translation should not take the entire gallery offline.
    const html = await renderMarkdownFile(file).catch((error) => {
      console.warn('Unable to load gallery images from', file, error);
      return '';
    });
    for (const image of parse(html).querySelectorAll('img[src]')) {
      const figure = image.closest('figure');
      add(
        image.getAttribute('src') || '',
        image.getAttribute('alt'),
        figure?.querySelector('figcaption')?.text.trim(),
        figure?.classList.contains('article-figure--clockwise'),
        link,
      );
    }
  }
  for (const image of article.galleryImages ?? []) add(image.src, image.alt);
  return [...photos.values()];
}

export async function repositoryGallery() {
  const [{ photos, hidden }, articles] = await Promise.all([legacyGallery(), legacyArticles()]);
  const illustrations = (await Promise.all(articles.map(articlePhotos))).flat();
  return combine(photos, illustrations.filter((photo) => !hidden.has(photo.src)));
}

// Only repository files are immutable for the lifetime of a deployment.
// Always use the current public catalog for updates, unpublishes and rollbacks.
let repositoryPhotos: GalleryPhoto[] | undefined;
export async function getGalleryPhotos(): Promise<GalleryPhoto[]> {
  const [catalog, legacy] = await Promise.all([
    publicCatalog(),
    repositoryPhotos ?? repositoryGallery(),
  ]);
  if (process.env.NODE_ENV === 'production') repositoryPhotos = legacy;
  return [...publishedGallery(catalog), ...legacy];
}
