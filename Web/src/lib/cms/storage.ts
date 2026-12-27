import 'server-only';
import { get, head, list, put } from '@vercel/blob';
import { CatalogConflict } from './diagnostics';
import { cache } from 'react';
import { type Catalog, CmsError, digest, hasBlobStore, type Snapshot } from './model';

const index = 'cms/catalog.json';
const privateBlob = { access: 'private', addRandomSuffix: false } as const;

export async function readCatalog() {
  if (!hasBlobStore()) throw new CmsError('Connect a private Blob store to the CMS.');
  const result = await get(index, {
    access: 'private',
    useCache: false,
    headers: { 'Accept-Encoding': 'identity' },
  });
  if (!result) return { entries: {} as Catalog, etag: undefined };
  if (!result.stream || !result.blob.etag) throw new CmsError('Cannot read publication index.');
  const { entries, busyUntil }: { entries: Catalog; busyUntil?: number } = await new Response(
    result.stream,
  ).json();
  return { entries, busyUntil, etag: result.blob.etag };
}

// get() exposes the HTTP representation tag, which may be quoted or weak.
// Only use the storage API's exact tag for ifMatch, and only after checking
// that head() still describes the body we read. Never re-tag stale entries.
function tagValue(tag: string) {
  return tag.replace(/^(?:W\/)?"([^"]+)"$/, '$1');
}

export async function readCatalogForWrite() {
  const catalog = await readCatalog();
  if (!catalog.etag) return catalog; // First publication uses create-only PUT.
  const metadata = await head(index);
  if (!metadata.etag || tagValue(metadata.etag) !== tagValue(catalog.etag))
    throw new CatalogConflict();
  return { ...catalog, etag: metadata.etag };
}

export const publicCatalog = cache(async (): Promise<Catalog> => {
  if (!hasBlobStore()) return {};
  return (await readCatalog()).entries;
});

export async function saveCatalog(entries: Catalog, etag?: string, busyUntil?: number) {
  const json = JSON.stringify({ entries, busyUntil });
  if (Buffer.byteLength(json) > 512_000)
    throw new CmsError('Publication index is full. Export before expanding.');
  const result = await put(index, json, {
    ...privateBlob,
    contentType: 'application/json',
    allowOverwrite: Boolean(etag),
    ifMatch: etag,
  });
  if (!result.etag) throw new CmsError('Publication index has no ETag. Refresh to check status.');
  return result.etag;
}

export async function readSnapshot(revision: string) {
  const result = await get('cms/posts/' + revision + '.json', { access: 'private' });
  if (!result?.stream) throw new CmsError('Missing published snapshot.');
  const json = await new Response(result.stream).text();
  if (digest(json) !== revision) throw new CmsError('Snapshot integrity check failed.');
  return JSON.parse(json) as Snapshot;
}

export function mediaPath(hash: string, small = false) {
  return 'cms/images/' + hash + (small ? '-640' : '') + '.webp';
}

// Count all objects (including unreferenced revisions) in a dedicated store.
export async function inventory() {
  const paths = new Set<string>();
  let bytes = 0;
  let cursor: string | undefined;
  do {
    const page = await list({ cursor, limit: 1000 });
    for (const blob of page.blobs) {
      paths.add(blob.pathname);
      bytes += blob.size;
    }
    cursor = page.cursor;
  } while (cursor);

  return async (path: string, value: Buffer | string, contentType: string) => {
    if (paths.has(path)) return;
    bytes += Buffer.byteLength(value);
    if (bytes > 750_000_000)
      throw new CmsError('Storage safety limit reached. Export and review Blob usage.');
    await put(path, value, { ...privateBlob, allowOverwrite: false, contentType });
    paths.add(path);
  };
}
export type Store = Awaited<ReturnType<typeof inventory>>;
