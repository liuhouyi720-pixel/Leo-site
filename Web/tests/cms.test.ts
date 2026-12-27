import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { RichTextItemResponse } from '@notionhq/client';
import { transition } from '../src/lib/cms/publish';
import { rich } from '../src/lib/cms/notion';
import { pageId, publicVersions, type Version } from '../src/lib/cms/model';
import { hasPreviewSettings, sign, verify } from '../src/lib/cms/auth';
import { uploadImage } from '../src/lib/cms/images';

test('CMS IDs and rich text are safe for the article renderer', () => {
  assert.throws(() => pageId('../etc/passwd'));
  const render = (href: string) =>
    rich([
      {
        annotations: { italic: true },
        plain_text: '<img src=x onerror=alert(1)>',
        href,
      } as RichTextItemResponse,
    ]);
  assert.equal(render('javascript:alert(1)'), '<em>&lt;img src=x onerror=alert(1)&gt;</em>');
  assert.match(render('https://site.test/"'), /href="https:\/\/site.test\/&quot;"/);
});

test('Session purpose, signature and expiry are enforced', () => {
  process.env.CMS_ORIGIN = 'http://localhost';
  process.env.CMS_SECRET = 'x'.repeat(32);
  const session = sign('session', '123', 60);
  assert.equal(verify('session', session), '123');
  assert.equal(verify('session', session + 'x'), undefined);
  assert.equal(verify('login', session), undefined);
  assert.equal(verify('session', sign('session', '123', -1)), undefined);
});

test('Unconfigured previews stop before sign-in or reading a draft', (t) => {
  t.mock.property(process, 'env', {
    NODE_ENV: 'test',
    CMS_ORIGIN: 'https://site.test',
    CMS_GITHUB_CLIENT_ID: 'id',
    CMS_GITHUB_CLIENT_SECRET: 'test',
    CMS_OWNER_ID: '1',
    CMS_SECRET: 's'.repeat(32),
    BLOB_READ_WRITE_TOKEN: 'test',
    NOTION_ARTICLES_ID: 'a'.repeat(32),
    NOTION_GALLERY_ID: 'b'.repeat(32),
  });
  assert.equal(hasPreviewSettings(), false);
  process.env.NOTION_TOKEN = 'test';
  assert.equal(hasPreviewSettings(), true);
  delete process.env.BLOB_READ_WRITE_TOKEN;
  assert.equal(hasPreviewSettings(), false);
  process.env.BLOB_STORE_ID = 'store_test';
  assert.equal(hasPreviewSettings(), true);
  process.env.NOTION_GALLERY_ID = process.env.NOTION_ARTICLES_ID;
  assert.equal(hasPreviewSettings(), false);
});

test('Reject non-Notion media before any network access', async () => {
  for (const url of [
    'https://127.0.0.1/',
    'http://s3.amazonaws.com/',
    'https://notion.so.example.org/',
  ])
    await assert.rejects(
      uploadImage(url, async () => {}),
      /Unsupported image host/,
    );
});

test('Repeats preserve history, unpublished entries stay hidden, rollback swaps versions', () => {
  const a: Version = {
    kind: 'article',
    title: 'A',
    date: '2026-01-01',
    category: '',
    slug: 'a',
    photos: [],
    summary: '',
    revision: 'first',
  };
  const b = { ...a, revision: 'second' };
  const first = transition('publish', undefined, a);
  const second = transition('publish', first, b);
  const repeated = transition('publish', second, b);
  assert.equal(repeated.previous, a);
  assert.throws(() => transition('rollback', first));
  const hidden = transition('unpublish', repeated);
  assert.deepEqual(publicVersions({ hidden }, 'article'), []);
  const restored = transition('rollback', hidden);
  assert.deepEqual(publicVersions({ restored }, 'article'), [a]);
  assert.equal(restored.previous, b);
});
