import { cleanJpeg, hardLimit, presets, type Preset } from './photo';

export function fit(width: number, height: number, edge: number) {
  const scale = Math.min(1, edge / Math.max(width, height));
  return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
}

function encode(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob?.type === 'image/jpeg'
          ? resolve(blob)
          : reject(Error('Could not compress. Close other tabs or choose a smaller photo.')),
      'image/jpeg',
      quality,
    ),
  );
}

// Use the native decoder (including HEIC on supporting Safari versions).
// HTMLImageElement applies EXIF orientation before drawing onto a fresh canvas.
export async function compress(file: File, preset: Preset, limit: number) {
  const fallback =
    'Cannot read this photo. In Photos, share with Options → Most Compatible, or export a JPEG and try again.';
  if (
    !/^(image\/(jpeg|png|webp|hei[cf](-sequence)?)|)$/i.test(file.type) ||
    (!file.type && !/\.(jpe?g|png|webp|hei[cf])$/i.test(file.name))
  )
    throw Error(fallback);
  const image = new Image();
  const canvas = document.createElement('canvas');
  const url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode().catch(() => {
      throw Error(fallback);
    });
    const { naturalWidth: w, naturalHeight: h } = image;
    if (!w || !h || w * h > 52_000_000) throw Error('Choose a photo under 52 megapixels.');
    const { edge, low, high } = presets[preset];
    const target = Math.min(high, limit, hardLimit);
    for (
      let longest = Math.min(edge, Math.max(w, h));
      longest >= 1;
      longest = Math.floor(longest * 0.8)
    ) {
      [canvas.width, canvas.height] = fit(w, h, longest);
      const context = canvas.getContext('2d');
      if (!context) throw Error('Low memory. Close other tabs and retry.');
      context.fillStyle = 'white';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      let best: Blob | undefined;
      let lower = 0.48,
        upper = 0.94;
      for (let n = 0; n < 6; n++) {
        const q = n === 0 ? 0.85 : (lower + upper) / 2;
        const candidate = await encode(canvas, q);
        if (candidate.size <= target) {
          best = candidate;
          if (candidate.size >= Math.min(low, target * 0.8) || q >= 0.93) break;
          lower = q;
        } else upper = q;
      }
      if (best) {
        const bytes = cleanJpeg(new Uint8Array(await best.arrayBuffer()));
        const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) =>
          b.toString(16).padStart(2, '0'),
        ).join('');
        return { hash, blob: new Blob([bytes], { type: 'image/jpeg' }) };
      }
      if (longest <= 320) break;
    }
    throw Error('Cannot fit the upload limit. Choose a smaller photo.');
  } finally {
    image.removeAttribute('src');
    URL.revokeObjectURL(url);
    canvas.width = canvas.height = 0;
  }
}
