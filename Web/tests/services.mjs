// Preloaded only by the local browser test. No test routes or auth overrides in the app.
import { appendFileSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

if (!process.env.CMS_TEST_FILE || process.env.VERCEL) throw Error('Local test only');
const objects = new Map();
const pages = new Map();
const json = Response.json.bind(Response);
const text = (plain_text) => [{ plain_text, annotations: { bold: true } }];
const file = { type: 'file', file: { url: 'https://s3.amazonaws.com/test.jpg' } };
const phonePhoto = { type: 'file', file: { url: 'https://s3.amazonaws.com/phone.heic' } };
const original = globalThis.fetch;
let serial = 0;
let conflictInjected = false;
const testState = () => JSON.parse(readFileSync(process.env.CMS_TEST_FILE, 'utf8'));

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input.url || input);
  const { hostname, pathname, searchParams } = url;
  const state = testState();
  if (hostname === 'github.com') return json({ access_token: 'test' });
  if (hostname === 'api.github.com') return json({ id: state.denied ? 42 : 1 });
  if (hostname === 'api.notion.com') {
    const gallery = pathname.includes('bbbbbbbb');
    const note = pathname.includes('dddddddd');
    if (pathname.includes('/pages/')) {
      const id = pathname.split('/').at(-1).replaceAll('-', '');
      const meta = pages.get(id) || { status: 'Draft' };
      if (state.date) meta.date = state.date;
      if (init.method === 'PATCH') {
        const patch = JSON.parse(init.body).properties;
        const active = JSON.parse(objects.get('cms/catalog.json').data).entries[id];
        const event = { id, patch, live: active?.live, date: active?.current.date };
        appendFileSync(process.env.CMS_TEST_FILE + '.log', JSON.stringify(event) + '\n');
        if (state.fail)
          return json({ code: 'validation_error', message: 'test' }, { status: 400 });
        meta.status = patch.Status.select.name;
        if (patch.Date) meta.date = patch.Date.date.start;
        if (patch.Slug) meta.slug = patch.Slug.rich_text[0].text.content;
      }
      pages.set(id, meta);
      return json({
        object: 'page',
        url: 'https://notion.so/test',
        last_edited_time: '2026-02-01',
        parent: { type: 'data_source_id', data_source_id: (gallery ? '2' : '1').repeat(32) },
        properties: {
          Title: { type: 'title', title: text(gallery ? 'Test gallery' : note ? 'Test note' : 'Test essay') },
          Status: { type: 'select', select: { name: meta.status } },
          Category: { type: 'select', select: { name: gallery ? 'Album' : note ? 'Note' : 'Essay' } },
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
      ? [block('image', { ...phonePhoto, caption: text('Photo caption') })]
      : nested
        ? [block('paragraph', { rich_text: text('Nested child') })]
        : second
          ? [block('quote', { rich_text: text('Page two') })]
          : [
              block('image', { type: 'file', file: { url: 'https://s3.amazonaws.com/beach.jpg' }, caption: text('On the beach') }),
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
    if (state.corrupt && pathname === '/beach.jpg') return new Response('not a photo');
    if (pathname === '/phone.heic') return new Response(readFileSync('tests/fixtures/two-colors.heic'));
    const data = await sharp({
      create: { width: 800, height: 600, channels: 3, background: pathname === '/beach.jpg' ? 'orange' : 'teal' },
    })
      .jpeg()
      .toBuffer();
    return new Response(data);
  }
  // Blob SDK v3 uses global fetch. Route only the test store and control
  // endpoint through the mock dispatcher, with external connections disabled.
  if (hostname === 'test.private.blob.vercel-storage.com' ||
      (hostname === 'vercel.com' && pathname.startsWith('/api/blob')))
    return original(input, { ...init, dispatcher: agent });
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
            headers: {
              etag: obj.pathname === 'cms/catalog.json' ? 'W/"' + obj.etag + '"' : obj.etag,
              'content-length': String(obj.size),
            },
          },
        }
      : { statusCode: 404, data: '' };
  })
  .persist();
const api = agent.get('https://vercel.com');
api
  .intercept({ path: /.*/ })
  .reply(({ path }) => {
    const key = new URL(path, 'https://vercel.com').searchParams.get('url');
    if (key) {
      const item = objects.get(key);
      if (!item) return { statusCode: 404, data: { error: { code: 'not_found' } } };
      const etag = testState().mismatch ? 'other-version' : item.etag;
      const size = testState().oversized && key.startsWith('cms/images/') ? 1_000_000 : item.size;
      return { statusCode: 200, data: { etag, pathname: key, size } };
    }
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
    if (key.startsWith('cms/images/')) {
      const image = Buffer.from(body);
      appendFileSync(process.env.CMS_TEST_FILE + '.images', JSON.stringify({
        key, size: image.length, format: image.toString('ascii', 8, 12),
      }) + '\n');
    }
    const prior = objects.get(key);
    if (new Headers(headers).get('x-if-match') !== (prior?.etag || null))
      return { statusCode: 412, data: { error: { code: 'precondition_failed' } } };
    const data = Buffer.from(body);
    const activation = key === 'cms/catalog.json' && JSON.parse(data).busyUntil;
    const state = testState();
    const conflict = { statusCode: 412, data: { error: { code: 'precondition_failed' } } };
    if (activation) {
      if (state.denyActivation)
        return { statusCode: 403, data: { error: { code: 'forbidden' } } };
      if (state.failActivation) return conflict;
      if (state.concurrentUpdate) {
        const catalog = JSON.parse(prior.data);
        catalog.entries[state.concurrentUpdate].generation = 'other-publisher';
        const updated = Buffer.from(JSON.stringify(catalog));
        objects.set(key, { ...prior, data: updated, size: updated.length, etag: String(++serial) });
        return conflict;
      }
      if (state.conflictOnce && !conflictInjected) {
        conflictInjected = true;
        objects.set(key, { ...prior, etag: String(++serial) });
        return conflict;
      }
    }
    const meta = { etag: String(++serial), pathname: key, size: data.length };
    objects.set(key, { ...meta, data });
    if (activation && state.lostReply) return conflict;
    return { statusCode: 200, data: meta };
  })
  .persist();
