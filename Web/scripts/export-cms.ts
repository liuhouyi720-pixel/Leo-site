import { get } from '@vercel/blob';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, relative, isAbsolute, sep } from 'node:path';
import { digest } from '../src/lib/cms/model';
import { readCatalog, readSnapshot, mediaPath } from '../src/lib/cms/storage';

const filename = (hash: string) => (hash.endsWith('.jpg') ? hash : hash + '.webp');

async function main() {
  const out = resolve(process.argv[2] || '../cms-export');
  const path = relative(process.cwd(), out);
  if (!path.startsWith('..' + sep) && !isAbsolute(path))
    throw Error('Export outside the web root.');
  const { entries } = await readCatalog();
  await mkdir(out, { mode: 0o700 });
  await mkdir(resolve(out, 'media'));
  const seen = new Set<string>();
  const posts = [];
  for (const entry of Object.values(entries)) {
    if (!entry.live) continue;
    const post = await readSnapshot(entry.current.revision);
    for (const { hash } of post.photos) {
      if (seen.has(hash)) continue;
      const result = await get(mediaPath(hash), { access: 'private' });
      if (!result?.stream) throw Error('Missing image ' + hash);
      const bytes = Buffer.from(await new Response(result.stream).arrayBuffer());
      if (digest(bytes) !== hash.split('.')[0]) throw Error('Damaged image ' + hash);
      await writeFile(resolve(out, 'media', filename(hash)), bytes);
      seen.add(hash);
    }
    // Portable, relative paths. The JSON preserves captions and cover order.
    posts.push({
      ...post,
      photos: post.photos.map((p) => ({ ...p, file: 'media/' + filename(p.hash) })),
      html: post.html
        .replace(/<img src="\/media\/([0-9a-f]{64}\.jpg)"/g, '<img src="media/$1"')
        .replace(
          /<img src="\/media\/([0-9a-f]{64})" srcset="[^"]+" sizes="[^"]+"/g,
          '<img src="media/$1.webp"',
        ),
    });
  }
  await writeFile(resolve(out, 'published.json'), JSON.stringify(posts, null, 2));
  console.log('Exported %d publications and %d images.', posts.length, seen.size);
}
main().catch(() => {
  console.error(
    'Export incomplete. Check the private store token and choose a new output directory.',
  );
  process.exitCode = 1;
});
