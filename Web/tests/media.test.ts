import { test } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { fit } from '../src/lib/compress';
import { cleanJpeg, hardLimit, type Preset } from '../src/lib/photo';
import { inspectPhoto, photoId, reserve } from '../src/lib/cms/library';
import { mediaText, placements } from '../src/lib/cms/placements';
import { digest } from '../src/lib/cms/model';
import { mediaPath, setting } from '../src/lib/cms/storage';

test('Long edge limits preserve aspect ratio without enlarging small photos', () => {
  assert.deepEqual(fit(4000, 3000, 1600), [1600, 1200]);
  assert.deepEqual(fit(3000, 4000, 2400), [1800, 2400]);
  assert.deepEqual(fit(82, 131, 1600), [82, 131]);
});

test('Upload IDs, sizes, presets, and configured limits fail closed', async () => {
  const id = 'a'.repeat(64);
  assert.equal(mediaPath(id + '.jpg'), 'cms/mobile/' + id + '.jpg');
  assert.equal(mediaPath(id, true), 'cms/images/' + id + '-640.webp');
  assert.throws(() => photoId('../cms/catalog.json'));
  assert.throws(() => setting('TEST_UNUSED', 11, 10));
  await assert.rejects(reserve(id, hardLimit + 1, 'blog'), /size/);
  await assert.rejects(reserve(id, 1, 'other' as Preset), /preset/);
});

test('Sharp verifies actual bytes, dimensions, metadata, full decode and digest', async () => {
  const image = sharp({ create: { width: 1700, height: 1100, channels: 3, background: 'red' } });
  const original = await image.clone().withMetadata({ orientation: 6 }).jpeg().toBuffer();
  const bytes = Buffer.from(cleanJpeg(original));
  assert.ok(bytes.length < original.length);
  assert.equal((await sharp(bytes).metadata()).exif, undefined);
  const inspect = (data: Buffer, preset: Preset = 'gallery', hash = digest(data)) =>
    inspectPhoto(data, { hash, size: data.length, preset, expires: 1, created: 1 });
  assert.equal((await inspect(bytes)).width, 1700);
  await assert.rejects(inspect(original));
  await assert.rejects(inspect(bytes, 'blog'));
  await assert.rejects(inspect(bytes, 'gallery', digest('wrong')));
  await assert.rejects(inspect(await image.png().toBuffer()));
  await assert.rejects(inspect(Buffer.concat([bytes, Buffer.from('trailing')])));
  await assert.rejects(inspect(Buffer.concat([bytes.subarray(0, -1000), Buffer.from([255, 217])])));
});

test('Notion media order and Unicode survive text chunking, duplicate and invalid covers fail', () => {
  const items = Array.from({ length: 10 }, (_, i) => ({
    hash: digest(String(i)),
    caption: '🍉'.repeat(150),
    cover: i === 3,
  }));
  const chunks = mediaText(items);
  assert.ok(
    chunks.length > 1 &&
      chunks.every((c) => c.text.content.length <= 2000 && c.text.content.isWellFormed()),
  );
  const parsed = JSON.parse(chunks.map((c) => c.text.content).join(''));
  assert.deepEqual(placements(parsed, 'article'), items);
  assert.throws(() => placements(parsed, 'gallery'));
  assert.throws(() => placements([items[0], items[0]], 'gallery'));
  assert.throws(() => placements([{ ...items[0], cover: true }, items[3]], 'article'));
  assert.throws(() => placements([{ ...items[1], caption: 'a'.repeat(301) }], 'gallery'));
});
