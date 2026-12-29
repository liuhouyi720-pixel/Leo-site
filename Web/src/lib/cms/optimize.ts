import 'server-only';
import sharp, { type Metadata, type Sharp } from 'sharp';
import { CmsError, maxImageBytes } from './model';

export const inputLimit = 16_000_000;
export const edges = { article: 1920, gallery: 2400 };
const pixelLimit = 52_000_000;
const unsupported =
  'Cannot read this photo. Upload a still JPEG, PNG, WebP, AVIF or HEIC. On iPhone, try Most Compatible or export a JPEG.';

// The Linux Sharp distribution reads HEIF headers but lacks the HEVC decoder.
// libheif applies the container rotation and mirroring when decoding the primary image.
async function decodeHeic(input: Buffer, metadata: Metadata) {
  const { default: decode } = await import('heic-decode');
  const images = await decode.all({ buffer: input });
  try {
    const primary = images[metadata.pagePrimary ?? 0];
    if (!primary || primary.width * primary.height > pixelLimit) throw new CmsError(unsupported);
    const { data, width, height } = await primary.decode();
    return sharp(data, { raw: { width, height, channels: 4 } });
  } finally {
    images.dispose();
  }
}

// Decode and orient only once. Retry encodes from these pixels, never from a
// previous lossy output. Sharp drops source metadata on conversion to raw pixels.
async function encode(image: Sharp, edge: number) {
  const { data, info } = await image
    .autoOrient()
    .resize(edge, edge, { fit: 'inside', withoutEnlargement: true })
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  let target = Math.max(info.width, info.height);
  for (let pass = 0; pass < 5; pass++) {
    const resized = sharp(data, { raw: info }).resize(target, target, {
      fit: 'inside',
      withoutEnlargement: true,
    });
    let length = 0;
    for (const quality of [85, 72, 60]) {
      const output = await resized.clone().webp({ quality }).toBuffer();
      length = output.length;
      if (length > 0 && length < maxImageBytes) return output;
    }
    // Estimate the next pixel area using the measured byte count. Leave
    // headroom for incompressible detail and the lossless alpha channel.
    target = Math.floor(target * Math.min(0.85, 0.92 * Math.sqrt(maxImageBytes / length)));
    if (!target) break;
  }
  throw new CmsError('Cannot compress this photo below 1 MB. Try a smaller image.');
}

export async function prepareImage(input: Buffer, edge: number) {
  if (input.length > inputLimit)
    throw new CmsError('Photo exceeds 16 MB. Choose a smaller upload.');
  if (!input.length) throw new CmsError(unsupported);
  const image = sharp(input, { limitInputPixels: pixelLimit });
  const metadata = await image.metadata().catch((error: unknown) => {
    if (error instanceof Error && /pixel limit/i.test(error.message))
      throw new CmsError('Choose a photo up to 52 megapixels.');
    throw new CmsError(unsupported);
  });
  const { format, compression, width, height, pages } = metadata;
  const heic = format === 'heif' && compression === 'hevc';
  if (
    !['jpeg', 'png', 'webp'].includes(format) &&
    !(format === 'heif' && compression === 'av1') &&
    !heic
  )
    throw new CmsError(unsupported);
  if (!heic && pages && pages > 1)
    throw new CmsError('Choose a still image instead of an animation.');

  // Both sections can share the same result when no downsampling is needed.
  const target = Math.min(edge, Math.max(width, height));
  return {
    target,
    async compress() {
      try {
        const source = heic ? await decodeHeic(input, metadata) : image;
        return await encode(source, target);
      } catch (error) {
        if (error instanceof CmsError) throw error;
        throw new CmsError(unsupported);
      }
    },
  };
}
