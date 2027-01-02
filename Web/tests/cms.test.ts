import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { RichTextItemResponse } from '@notionhq/client';
import { BlobError } from '@vercel/blob';
import { PublicationTrace } from '../src/lib/cms/diagnostics';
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
      uploadImage(url, { cachedImage: async () => undefined, saveImage: async () => '' }, 'article'),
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

test('Publish diagnostics correlate failures without exposing upstream messages', (t) => {
  const log = t.mock.method(console, 'error', () => {});
  const trace = new PublicationTrace();
  trace.stage = 'catalog.activate';
  const privateUrl = 'https://example.org/private?token=secret';
  const failure = trace.log(new BlobError('Failed to fetch blob: 403 ' + privateUrl), 'failed');
  assert.equal(failure.code, 'BLOB_ACCESS');
  assert.doesNotMatch(failure.message, /secret/);
  const network = trace.log(new Error(privateUrl, { cause: { code: 'ECONNRESET' } }), 'failed');
  assert.equal(network.code, 'NETWORK_ERROR');
  assert.equal(log.mock.calls.length, 2);
  for (const call of log.mock.calls) {
    const line = String(call.arguments[0]);
    assert.doesNotMatch(line, /secret/);
    assert.equal(JSON.parse(line).ref, trace.ref);
    assert.equal(JSON.parse(line).stage, trace.stage);
  }
});
