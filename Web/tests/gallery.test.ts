import assert from 'node:assert/strict';
import { test } from 'node:test';
import { transition } from '../src/lib/cms/publish';
import type { Version } from '../src/lib/cms/model';
import { repositoryGallery, publishedGallery } from '../src/lib/gallery';

const essay: Version = {
  kind: 'article', slug: 'first-essay', category: 'Essay', title: 'First essay',
  summary: 'A day at the beach', date: '2026-06-12', revision: 'one',
  photos: [{ hash: 'portrait', caption: '' }, { hash: 'beach', caption: 'On the shore' }],
};

test('Only current, published article photos and links appear, including on rollback', () => {
  const first = transition('publish', undefined, essay);
  const second = transition('publish', first, {
    ...essay, revision: 'two', title: 'Revised', photos: [{ hash: 'city', caption: 'New York' }],
  });
  const photos = publishedGallery({ second });
  assert.deepEqual(photos.map((photo) => photo.src), ['/media/city']);
  assert.equal(photos[0].sources?.[0].label, 'Revised');
  assert.deepEqual(publishedGallery({ hidden: transition('unpublish', second) }), []);
  const restored = publishedGallery({ restored: transition('rollback', second) });
  assert.deepEqual(restored.map((photo) => photo.src), ['/media/portrait', '/media/beach']);
  assert.equal(restored[1].caption, 'On the shore');
  assert.equal(restored[0].sources?.[0].href, '/article/first-essay');
});

test('A shared photo keeps album metadata and links to every live article exactly once', () => {
  const album = transition('publish', undefined, {
    ...essay, kind: 'gallery', title: 'Florida', summary: '',
    photos: [{ hash: 'beach', caption: 'Cape Canaveral' }, { hash: 'alone', caption: '' }],
  });
  const first = transition('publish', undefined, essay);
  const note = transition('publish', undefined, {
    ...essay, slug: 'note', category: 'Note', photos: [essay.photos[1], essay.photos[1]],
  });
  const photos = publishedGallery({ first, note, album });
  assert.equal(photos.length, 3);
  const shared = photos.find((p) => p.src === '/media/beach')!;
  assert.equal(shared.title, 'Florida');
  assert.equal(shared.caption, 'Cape Canaveral');
  assert.deepEqual(shared.sources?.map((s) => s.href), ['/article/first-essay', '/article/note']);
  assert.equal(photos.find((p) => p.src === '/media/alone')?.sources, undefined);
  const remaining = publishedGallery({ first: transition('unpublish', first), album });
  assert.equal(remaining.length, 2);
  assert.equal(remaining[0].sources, undefined);
});

test('Repository covers, figures, Markdown and extra images retain existing gallery links', async () => {
  const photos = await repositoryGallery();
  assert.equal(new Set(photos.map((p) => p.src)).size, photos.length);
  const links = (file: string) => photos.find((p) => p.src.endsWith('/' + file))?.sources?.map((s) => s.href);
  for (const file of ['new-york-sunset-overlook.webp', 'new-york-baruch-graduation.webp', 'new-york-rainbow-skyline.webp'])
    assert.deepEqual(links(file), ['/article/from-new-york-to-champaign']);
  assert.deepEqual(links('presentation.jpg'), ['/projects/healthcare-case-competition', '/article/rethinking-american-healthcare']);
  assert.deepEqual(links('silicon-valley-fire-2.jpg'), ['/article/fire-from-silicon-valley', '/article/philosophy-ai']);
  assert.deepEqual(links('chinatown-gate.webp'), ['/article/follow-my-heart']);
});
