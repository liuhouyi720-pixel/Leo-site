import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import sharp from 'sharp';
import { CmsError, digest, maxImageBytes } from '../src/lib/cms/model';
import { edges, prepareImage } from '../src/lib/cms/optimize';
import { uploadImage } from '../src/lib/cms/images';

async function optimize(bytes: Buffer, edge = edges.article) {
  const output = await (await prepareImage(bytes, edge)).compress();
  const meta = await sharp(output).metadata();
  assert.equal(meta.format, 'webp');
  assert.ok(output.length > 0 && output.length < maxImageBytes);
  assert.equal(meta.exif, undefined);
  assert.equal(meta.xmp, undefined);
  assert.equal(meta.icc, undefined);
  assert.equal(meta.orientation, undefined);
  return { meta, output };
}

function solid(width: number, height: number) {
  return sharp({ create: { width, height, channels: 3, background: 'teal' } });
}

test('Blog and Gallery use different caps and preserve orientation and aspect ratio', async () => {
  const source = await solid(3600, 2400)
    .withMetadata({ orientation: 6 })
    .withExifMerge({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '40/1 1/1 1/1' } })
    .jpeg()
    .toBuffer();
  assert.ok((await sharp(source).metadata()).exif);
  for (const [edge, width] of [
    [edges.article, 1280],
    [edges.gallery, 1600],
  ]) {
    const { meta } = await optimize(source, edge);
    assert.deepEqual([meta.width, meta.height], [width, edge]);
  }
});

test('Small transparent PNG stays small, retains alpha and uses quality 85 on the first pass', async () => {
  const source = await sharp({
    create: { width: 123, height: 57, channels: 4, background: '#20a08080' },
  })
    .png()
    .toBuffer();
  const { meta, output } = await optimize(source);
  assert.deepEqual([meta.width, meta.height, meta.hasAlpha], [123, 57, true]);
  assert.equal((await sharp(output).raw().toBuffer())[3], 128);
  assert.deepEqual(output, await sharp(source).webp({ quality: 85 }).toBuffer());
});

test('HEIC container rotation is applied once and AVIF is supported', async () => {
  // Synthetic red/blue 96x64 HEVC image with a 90-degree orientation.
  const source = await readFile('tests/fixtures/two-colors.heic');
  const { meta, output } = await optimize(source);
  assert.deepEqual([meta.width, meta.height], [64, 96]);
  const pixels = await sharp(output).removeAlpha().raw().toBuffer();
  assert.ok(pixels[0] > 220 && pixels.at(-1)! > 220);
  const avif = await optimize(await solid(240, 120).avif().toBuffer());
  assert.deepEqual([avif.meta.width, avif.meta.height], [240, 120]);
});

test('High entropy WebP forces adaptive quality and resolution below the exclusive limit', async (t) => {
  const width = 2160;
  const height = 1440;
  const noise = Buffer.alloc(width * height * 3);
  let seed = 42;
  for (let i = 0; i < noise.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    noise[i] = seed >>> 24;
  }
  const source = await sharp(noise, { raw: { width, height, channels: 3 } })
    .webp({ lossless: true })
    .toBuffer();
  assert.ok(source.length > maxImageBytes);
  const { meta, output } = await optimize(source, edges.gallery);
  assert.ok(meta.width < width && Math.abs(meta.width - meta.height * 1.5) <= 1);
  t.diagnostic(
    source.length + ' bytes → ' + output.length + ' bytes at ' + meta.width + '×' + meta.height,
  );
});

test('Identical source bytes reuse the optimized hash across temporary URLs, changes invalidate it', async (t) => {
  let input = await solid(3000, 1500).jpeg().toBuffer();
  t.mock.method(globalThis, 'fetch', async () => new Response(new Uint8Array(input)));
  const cache = new Map<string, string>();
  const saveImage = t.mock.fn(async (key: string, value: Buffer) => {
    assert.ok(value.length < maxImageBytes);
    assert.equal((await sharp(value).metadata()).format, 'webp');
    const hash = digest(value);
    cache.set(key, hash);
    return hash;
  });
  const store = { cachedImage: async (key: string) => cache.get(key), saveImage };
  const url = 'https://s3.amazonaws.com/photo.jpg?signature=';
  const first = await uploadImage(url + 'a', store, 'article');
  const encode = t.mock.method(sharp.prototype, 'webp');
  assert.equal(await uploadImage(url + 'b', store, 'article'), first);
  assert.equal(encode.mock.callCount(), 0);
  assert.equal(saveImage.mock.callCount(), 1);
  assert.notEqual(await uploadImage(url + 'b', store, 'gallery'), first);
  input = await solid(300, 150).jpeg().toBuffer();
  const changed = await uploadImage(url + 'b', store, 'article');
  assert.notEqual(changed, first);
  assert.equal(await uploadImage(url + 'c', store, 'gallery'), changed);
  assert.equal(saveImage.mock.callCount(), 3);
});

test('Bad input and failed compression never send source bytes to storage', async (t) => {
  const saveImage = t.mock.fn(async () => 'unexpected');
  const store = { cachedImage: async () => undefined, saveImage };
  const url = 'https://s3.amazonaws.com/photo.jpg';
  let bytes = Buffer.from('damaged');
  t.mock.method(globalThis, 'fetch', async () => new Response(new Uint8Array(bytes)));
  await assert.rejects(uploadImage(url, store, 'article'), /Most Compatible/);
  bytes = Buffer.alloc(16_000_001);
  await assert.rejects(uploadImage(url, store, 'article'), /16 MB/);
  bytes = Buffer.from(await solid(40, 25).jpeg().toBuffer());
  t.mock.method(sharp.prototype, 'webp', () => {
    throw Error('encoder error');
  });
  await assert.rejects(uploadImage(url, store, 'article'), CmsError);
  assert.equal(saveImage.mock.callCount(), 0);
});
