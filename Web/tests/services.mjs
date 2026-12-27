// Preloaded only by the local browser test. No test routes or auth overrides in the app.
import { appendFileSync, readFileSync, readdirSync } from 'node:fs';
import sharp from 'sharp';

if (!process.env.CMS_TEST_FILE || process.env.VERCEL) throw Error('Local test only');
const objects = new Map();
// Browser PUTs are intercepted by Playwright and saved only in its temp directory.
function importUploads() {
  const parent = new URL('.', 'file://' + process.env.CMS_TEST_FILE);
  for (const name of readdirSync(parent)) {
    if (!/^[0-9a-f]{64}\.jpg$/.test(name)) continue;
    const pathname = 'cms/mobile/' + name;
    if (objects.has(pathname)) continue;
    const data = readFileSync(new URL(name, parent));
    objects.set(pathname, { pathname, data, size: data.length, etag: name });
  }
}
const pages = new Map();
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
    const note = pathname.includes('dddddddd');
    if (pathname.includes('/data_sources/')) {
      const ids = pathname.includes('22222222') ? ['b'] : ['a', 'd'];
      const results = await Promise.all(
        ids.map(async (id) =>
          (await globalThis.fetch('https://api.notion.com/v1/pages/' + id.repeat(32))).json(),
        ),
      );
      return json({ object: 'list', results, has_more: false, next_cursor: null });
    }
    if (pathname.includes('/pages/')) {
      const id = pathname.split('/').at(-1).replaceAll('-', '');
      const meta = pages.get(id) || { status: 'Draft' };
      if (state.date) meta.date = state.date;
      if (init.method === 'PATCH') {
        const patch = JSON.parse(init.body).properties;
        if (patch.Media) {
          if (Object.keys(patch).length !== 1) throw Error('Unexpected properties');
          meta.media = patch.Media.rich_text.map((t) => ({ plain_text: t.text.content }));
          return json({ object: 'page', id });
        }
        const active = JSON.parse(objects.get('cms/catalog.json').data).entries[id];
        const event = { id, patch, live: active?.live, date: active?.current.date };
        appendFileSync(process.env.CMS_TEST_FILE + '.log', JSON.stringify(event) + '\n');
        if (state.fail) return json({ code: 'validation_error', message: 'test' }, { status: 400 });
        meta.status = patch.Status.select.name;
        if (patch.Date) meta.date = patch.Date.date.start;
        if (patch.Slug) meta.slug = patch.Slug.rich_text[0].text.content;
      }
      pages.set(id, meta);
      return json({
        object: 'page',
        id,
        url: 'https://notion.so/test',
        last_edited_time: '2026-02-01',
        parent: { type: 'data_source_id', data_source_id: (id.startsWith('f') ? '3' : gallery ? '2' : '1').repeat(32) },
        properties: {
          Media: { type: 'rich_text', rich_text: meta.media || [] },
          Title: {
            type: 'title',
            title: text(gallery ? 'Test gallery' : note ? 'Test note' : 'Test essay'),
          },
          Status: { type: 'select', select: { name: meta.status } },
          Category: {
            type: 'select',
            select: { name: gallery ? 'Album' : note ? 'Note' : 'Essay' },
          },
          Date: { type: 'date', date: meta.date ? { start: meta.date } : null },
          Cover: { type: 'files', files: gallery || note ? [] : [file] },
          Slug: { type: 'rich_text', rich_text: meta.slug ? text(meta.slug) : [] },
          Summary: { type: 'rich_text', rich_text: [] },
        },
      });
    }
    const block = (type, value) => ({ object: 'block', type, [type]: value });
    if (note)
      return json({
        object: 'list',
        results: [block('paragraph', { rich_text: text(state.body) })],
        has_more: false,
        next_cursor: null,
      });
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
    importUploads();
    const obj = objects.get(path.slice(1).split('?')[0]);
    return obj
      ? {
          statusCode: 200,
          data: obj.data,
          responseOptions: {
            headers: {
              'content-type': obj.pathname.endsWith('.jpg')
                ? 'image/jpeg'
                : 'application/octet-stream',
              etag: obj.etag,
              'content-length': String(obj.size),
            },
          },
        }
      : { statusCode: 404, data: '' };
  })
  .persist();
const api = agent.get('https://vercel.com');
api
  .intercept({ path: /signed-token/, method: 'POST' })
  .reply(({ body }) => {
    const scope = { ...JSON.parse(body), storeId: 'store_test' };
    return {
      statusCode: 200,
      data: {
        clientSigningToken: 'local-test-only',
        delegationToken: Buffer.from(JSON.stringify(scope)).toString('base64url') + '.mock',
      },
    };
  })
  .persist();
api
  .intercept({ path: /.*/ })
  .reply(() => {
    importUploads();
    return {
      statusCode: 200,
      data: { blobs: [...objects.values()].map(({ pathname, size }) => ({ pathname, size })) },
    };
  })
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
      if (JSON.parse(data).busyUntil)
        return { statusCode: 412, data: { error: { code: 'precondition_failed' } } };
    }
    const meta = { etag: String(++serial), pathname: key, size: data.length };
    objects.set(key, { ...meta, data });
    return { statusCode: 200, data: meta };
  })
  .persist();
