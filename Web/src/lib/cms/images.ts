import 'server-only';
import { CmsError, digest, type Snapshot } from './model';
import { edges, inputLimit, prepareImage } from './optimize';
import { type Store } from './storage';

export async function readImage(stream: ReadableStream<Uint8Array>) {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > inputLimit) throw new CmsError('Photo exceeds 16 MB. Choose a smaller upload.');
    chunks.push(chunk);
  }
  if (!size) throw new CmsError('Empty photo. Refresh the preview or replace the image.');
  return Buffer.concat(chunks, size);
}

export async function uploadImage(
  url: string,
  store: Pick<Store, 'cachedImage' | 'saveImage'>,
  kind: Snapshot['kind'],
) {
  const source = new URL(url);
  // Only signed Notion file objects, never external embeds or redirects.
  if (
    source.protocol !== 'https:' ||
    source.port ||
    !/^(?:[a-z0-9-]+\.)*(?:amazonaws\.com|notion-static\.com|notion\.so)$/.test(source.hostname)
  )
    throw new CmsError('Unsupported image host. Upload the file directly to Notion.');

  const response = await fetch(source, {
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok || !response.body)
    throw new CmsError('Image download failed. Refresh the preview.');
  const input = await readImage(response.body);
  const image = await prepareImage(input, edges[kind]);
  // Notion rotates signed URLs. Only the downloaded bytes and encoding policy
  // identify the photo. Bump this version when the policy changes.
  const key = 'cms/image-cache/v1/' + image.target + '/' + digest(input) + '.json';
  const cached = await store.cachedImage(key);
  if (cached) return cached;
  return store.saveImage(key, await image.compress());
}
