// Deliberately read-only. This script has no apply mode or write credentials of its own.
import { get, list } from '@vercel/blob';
import { hasBlobStore, maxImageBytes } from '../src/lib/cms/model';
import { edges, inputLimit, prepareImage } from '../src/lib/cms/optimize';
import { readImage } from '../src/lib/cms/images';

async function main() {
  if (!hasBlobStore()) throw new Error('Missing store');
  let cursor: string | undefined;
  let candidates = 0;
  let skipped = 0;
  let before = 0;
  let after = 0;
  console.log('Read-only assessment of private CMS images at or above 1,000,000 bytes');
  do {
    const page = await list({ prefix: 'cms/images/', cursor, limit: 1000 });
    for (const { pathname, size } of page.blobs) {
      if (size < maxImageBytes || !/^cms\/images\/[a-f0-9]{64}(-640)?\.webp$/.test(pathname))
        continue;
      candidates++;
      try {
        if (size > inputLimit) throw new Error('Over input limit');
        const file = await get(pathname, { access: 'private' });
        if (!file?.stream) throw new Error('Unavailable');
        const bytes = await readImage(file.stream);
        if (bytes.length !== size) throw new Error('Size changed');
        // Historical originals are unavailable here. Use the least aggressive
        // full-size cap for shared, unpublished and unclassified objects.
        const edge = pathname.endsWith('-640.webp') ? 640 : edges.gallery;
        const optimized = await (await prepareImage(bytes, edge)).compress();
        before += size;
        after += optimized.length;
        console.log('%s  %d → %d bytes', pathname, size, optimized.length);
      } catch {
        skipped++;
        console.warn('%s  skipped (unreadable, changed or above input limits)', pathname);
      }
    }
    cursor = page.cursor;
  } while (cursor);
  console.log(
    JSON.stringify({
      candidates,
      skipped,
      assessedBytes: before,
      estimatedBytes: after,
      potentialSavingsBytes: before - after,
    }),
  );
  if (skipped) process.exitCode = 1;
}

main().catch(() => {
  console.error('Assessment failed. Check private Blob credentials and list access.');
  process.exitCode = 1;
});
