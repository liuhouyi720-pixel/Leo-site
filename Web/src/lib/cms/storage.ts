import 'server-only';
import { get, list, put } from '@vercel/blob';
import { cache } from 'react';
import { type Catalog, CmsError, digest, hasBlobStore, type Snapshot } from './model';

const index = 'cms/catalog.json';
const privateBlob = { access: 'private', addRandomSuffix: false } as const;

export async function readCatalog() {
  if (!hasBlobStore()) throw new CmsError('Connect a private Blob store to the CMS.');
  const result = await get(index, { access: 'private', useCache: false });
  if (!result) return { entries: {} as Catalog, etag: undefined };
  if (!result.stream || !result.blob.etag) throw new CmsError('Cannot read publication index.');
  const { entries, busyUntil }: { entries: Catalog; busyUntil?: number } = await new Response(
    result.stream,
  ).json();
  return { entries, busyUntil, etag: result.blob.etag };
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
  if (hash.endsWith('.jpg')) return 'cms/mobile/' + hash;
  return 'cms/images/' + hash + (small ? '-640' : '') + '.webp';
}

export function setting(key: string, fallback: number, max: number) {
  const value = Number(process.env[key] || fallback);
  if (!Number.isSafeInteger(value) || value < 1 || value > max)
    throw new CmsError('Check ' + key + ' in the server settings.');
  return value;
}

export const capacity = () => setting('CMS_STORAGE_BYTES', 750_000_000, 1_000_000_000);

// Count all objects including unreferenced revisions in a dedicated store.
export async function usage() {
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

  return { paths, bytes };
}

export async function inventory() {
  const { paths, bytes: used } = await usage();
  let bytes = used;
  return async (path: string, value: Buffer | string, contentType: string) => {
    if (paths.has(path)) return;
    bytes += Buffer.byteLength(value);
    if (bytes > capacity())
      throw new CmsError('Storage safety limit reached. Export and review Blob usage.');
    await put(path, value, { ...privateBlob, allowOverwrite: false, contentType });
    paths.add(path);
  };
}
export type Store = Awaited<ReturnType<typeof inventory>>;
