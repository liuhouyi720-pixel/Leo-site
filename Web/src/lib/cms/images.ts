import 'server-only';
import sharp from 'sharp';
import { CmsError, digest } from './model';
import { mediaPath, type Store } from './storage';

const limit = 16_000_000;

export async function uploadImage(url: string, store: Store) {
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
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > limit) throw new CmsError('Photo exceeds 16 MB. Choose a smaller upload.');
    chunks.push(chunk);
  }
  const image = sharp(Buffer.concat(chunks), { limitInputPixels: 52_000_000 });
  const { format } = await image.metadata();
  if (!['jpeg', 'png', 'webp', 'avif'].includes(format))
    throw new CmsError('Upload JPEG, PNG, WebP or AVIF photos.');
  const resize = (width: number) =>
    image
      .clone()
      .rotate()
      .resize(width, width, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  const full = await resize(1920);
  if (full.length > 4_000_000)
    throw new CmsError('Compressed photo too large. Try a smaller file.');
  const hash = digest(full);
  await store(mediaPath(hash), full, 'image/webp');
  await store(mediaPath(hash, true), await resize(640), 'image/webp');
  return hash;
}
