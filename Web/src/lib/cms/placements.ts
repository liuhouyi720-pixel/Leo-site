import 'server-only';
import { type PageObjectResponse } from '@notionhq/client';
import type { Placement } from '../photo';
import { CmsError, digest, type Snapshot } from './model';
import { photoId, verifiedPhotos } from './library';

export function placements(input: unknown, kind: Snapshot['kind']): Placement[] {
  if (!Array.isArray(input) || input.length > 10) throw new CmsError('Use up to ten photos.');
  const seen = new Set<string>();
  let coverChosen = false;
  return input.map((item) => {
    const hash = photoId(item?.hash);
    if (seen.has(hash)) throw new CmsError('Remove duplicate photos.');
    seen.add(hash);
    const { caption, cover } = item;
    if (typeof caption !== 'string' || caption.length > 300 || typeof cover !== 'boolean')
      throw new CmsError('Use captions up to 300 characters.');
    if (cover && (kind !== 'article' || coverChosen)) throw new CmsError('Choose one blog cover.');
    if (cover) coverChosen = true;
    return { hash, caption, cover };
  });
}

export function readPlacements(page: PageObjectResponse, kind: Snapshot['kind']) {
  const field = page.properties.Media;
  if (!field) return [];
  if (field.type !== 'rich_text') throw new CmsError('Set Media to Text in Notion.');
  const raw = field.rich_text.map((t) => t.plain_text).join('');
  if (!raw.trim()) return [];
  try {
    return placements(JSON.parse(raw), kind);
  } catch {
    throw new CmsError('Check the Media field in Notion. It must contain the saved photo list.');
  }
}

export function mediaRevision(items: Placement[]) {
  return digest(JSON.stringify(items));
}

export async function checkPlacements(items: Placement[]) {
  if (!items.length) return;
  const ids = new Set((await verifiedPhotos()).map((photo) => photo.hash));
  if (items.some((item) => !ids.has(item.hash)))
    throw new CmsError('Unverified photo. Check your library.');
}

// Keep each Notion text object under 2,000 UTF-16 units without splitting emoji.
export function mediaText(items: Placement[]) {
  if (!items.length) return [];
  const chunks = [''];
  for (const character of JSON.stringify(items)) {
    if (chunks[chunks.length - 1].length + character.length > 1900) chunks.push('');
    chunks[chunks.length - 1] += character;
  }
  return chunks.map((content) => ({ text: { content } }));
}
