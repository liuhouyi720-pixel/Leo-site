// Preloaded only by the local browser test. No test routes or auth overrides in the app.
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

if (!process.env.CMS_TEST_FILE || process.env.VERCEL) throw Error('Local test only');
const objects = new Map();
const json = Response.json.bind(Response);
const text = (plain_text) => [{ plain_text, annotations: { bold: true } }];
const file = { type: 'file', file: { url: 'https://s3.amazonaws.com/test.jpg' } };
const original = globalThis.fetch;
let serial = 0;

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input.url || input);
  const { hostname, pathname, searchParams } = url;
  const state = JSON.parse(readFileSync(process.env.CMS_TEST_FILE, 'utf8'));
  if (hostname === 'github.com') return json({ access_token: 'test' });
  if (hostname === 'api.github.com') return json({ id: state.denied ? 42 : 1 });
  if (hostname === 'api.notion.com') {
    const gallery = pathname.includes('bbbbbbbb');
    if (pathname.includes('/pages/')) {
      if (init.method === 'PATCH' && state.fail)
        return json({ code: 'validation_error', message: 'test' }, { status: 400 });
      return json({
        object: 'page',
        url: 'https://notion.so/test',
        last_edited_time: '2026-02-01',
        parent: { type: 'data_source_id', data_source_id: (gallery ? '2' : '1').repeat(32) },
        properties: {
          Title: { type: 'title', title: text(gallery ? 'Test gallery' : 'Test essay') },
          Status: { type: 'select' },
          Category: { type: 'select' },
          Date: { type: 'date' },
          Cover: { type: 'files', files: gallery ? [] : [file] },
          Slug: { type: 'rich_text', rich_text: [] },
          Summary: { type: 'rich_text', rich_text: [] },
        },
      });
    }
    const block = (type, value) => ({ object: 'block', type, [type]: value });
    const nested = pathname.includes('cccccccc');
    const second = searchParams.has('start_cursor');
    const more = !gallery && !nested && !second;
    const results = gallery
      ? [block('image', { ...file, caption: text('Photo caption') })]
      : nested
        ? [block('paragraph', { rich_text: text('Nested child') })]
        : second
          ? [block('quote', { rich_text: text('Page two') })]
          : [
              block('heading_1', { rich_text: text('Heading') }),
              block('paragraph', { rich_text: text(state.body + ' <script>') }),
              {
                ...block('bulleted_list_item', { rich_text: text('List') }),
                id: 'c'.repeat(32),
                has_children: true,
              },
            ];
    return json({ object: 'list', results, has_more: more, next_cursor: more ? 'second' : null });
  }
  if (hostname === 's3.amazonaws.com') {
    const data = await sharp({
      create: { width: 800, height: 600, channels: 3, background: 'teal' },
    })
      .jpeg()
      .toBuffer();
    return new Response(data);
  }
  if (hostname === 'localhost' || hostname === '127.0.0.1') return original(input, init);
  throw Error('Unexpected network call: ' + hostname);
};

import { MockAgent, setGlobalDispatcher } from 'undici';
const agent = new MockAgent();
agent.disableNetConnect();
setGlobalDispatcher(agent);
agent
  .get('https://test.private.blob.vercel-storage.com')
  .intercept({ path: /.*/ })
  .reply(({ path }) => {
    const obj = objects.get(path.slice(1).split('?')[0]);
    return obj
      ? {
          statusCode: 200,
          data: obj.data,
          responseOptions: {
            headers: { etag: obj.etag, 'content-length': String(obj.size) },
          },
        }
      : { statusCode: 404, data: '' };
  })
  .persist();
const api = agent.get('https://vercel.com');
api
  .intercept({ path: /.*/ })
  .reply(() => ({
    statusCode: 200,
    data: { blobs: [...objects.values()].map(({ pathname, size }) => ({ pathname, size })) },
  }))
  .persist();
api
  .intercept({ path: /.*/, method: 'PUT' })
  .reply(({ path, headers, body }) => {
    const key = new URL(path, 'https://vercel.com').searchParams.get('pathname');
    const prior = objects.get(key);
    if (new Headers(headers).get('x-if-match') !== (prior?.etag || null))
      return { statusCode: 412, data: { error: { code: 'precondition_failed' } } };
    const data = Buffer.from(body);
    if (
      key === 'cms/catalog.json' &&
      JSON.parse(readFileSync(process.env.CMS_TEST_FILE)).failActivation
    ) {
      const catalog = JSON.parse(data);
      if (!catalog.busyUntil && Object.values(catalog.entries)[0]?.previous)
        return { statusCode: 412, data: { error: { code: 'precondition_failed' } } };
    }
    const meta = { etag: String(++serial), pathname: key, size: data.length };
    objects.set(key, { ...meta, data });
    return { statusCode: 200, data: meta };
  })
  .persist();
