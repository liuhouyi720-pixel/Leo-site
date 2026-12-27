"""Offline Studio checks using the existing simulated GitHub, Notion and private Blob store."""
import base64
import hashlib
import io
import json
import os
from urllib.parse import urlsplit, parse_qs
from PIL import Image
from playwright.sync_api import expect


def studio(owner, public, page, base, path):
    endpoint = base + '/api/cms/media'
    login = public.request.get(base + '/studio', max_redirects=0)
    assert login.status == 307 and login.headers['location'].endswith('/api/cms/login?id=studio')
    assert public.request.get(base + '/studio.webmanifest').json()['start_url'] == '/studio'
    assert public.request.get(base + '/studio.png').ok
    assert public.request.post(endpoint, data={'action': 'library'}).status == 403
    assert owner.request.post(endpoint, data={}, headers={'Origin': 'https://example.org'}).status == 403

    def post(body):
        return owner.request.post(endpoint, data=body, headers={'Origin': base})

    assert post({'action': 'load', 'id': 'f'*32}).status == 409
    denied = post({'action': 'reserve', 'size': 1500000, 'preset': 'gallery', 'hash': 'e'*64})
    assert denied.status == 409 and 'Storage limit' in denied.json()['error']
    assert post({'type': 'blob.generate-presigned-url', 'payload': {
        'pathname': 'cms/catalog.json', 'multipart': False}}).status == 409
    assert post({'action': 'reserve', 'size': 2000001, 'preset': 'blog', 'hash': 'f'*64}).status == 409
    assert post({'action': 'save', 'id': 'a'*32, 'revision': post({'action': 'load', 'id': 'a'*32}).json()['revision'],
                 'items': [{'hash': 'f'*64, 'caption': '', 'cover': False}]}).status == 409

    puts = []
    def direct(route):
        request = route.request
        headers = {'access-control-allow-origin': base, 'access-control-allow-methods': 'PUT',
                   'access-control-allow-headers': '*'}
        if request.method == 'OPTIONS':
            return route.fulfill(status=204, headers=headers)
        assert request.method == 'PUT'
        query = parse_qs(urlsplit(request.url).query)
        key = query['pathname'][0]
        token = query['vercel-blob-delegation'][0].split('.')[0]
        scope = json.loads(base64.urlsafe_b64decode(token + '==='))
        data = request.post_data_buffer
        assert scope['operations'] == ['put'] and scope['allowedContentTypes'] == ['image/jpeg']
        assert scope['maximumSizeInBytes'] == len(data) <= 2_000_000
        assert key == scope['pathname'] == 'cms/mobile/' + hashlib.sha256(data).hexdigest() + '.jpg'
        assert query['vercel-blob-allow-overwrite'] == ['false']
        assert query['vercel-blob-add-random-suffix'] == ['false']
        assert request.headers['x-vercel-blob-access'] == 'private'
        image = Image.open(io.BytesIO(data))
        assert image.format == 'JPEG' and not image.getexif()
        out = path.parent / key.split('/')[-1]
        assert not out.exists()
        out.write_bytes(data)
        puts.append((out, image.size))
        route.fulfill(json={'pathname': key, 'url': 'https://test.private.blob.vercel-storage.com/' + key,
                            'contentType': 'image/jpeg', 'etag': 'test'}, headers=headers)

    # Lose one response after the PUT. The retry must reuse the existing private object.
    lost = []
    def interrupt(route):
        if not lost and route.request.post_data_json.get('action') == 'confirm':
            lost.append(True)
            return route.abort()
        route.continue_()

    # Chromium's network inspector omits streaming PUT bodies. Consume the SDK's
    # progress stream before passing it to the offline route interceptor.
    page.add_init_script('''{
      const send = window.fetch;
      window.fetch = async function (url, init) {
        if (String(url).startsWith('https://vercel.com/api/blob/') && init?.body instanceof ReadableStream)
          init = { ...init, body: await new Response(init.body).arrayBuffer() };
        return send(url, init);
      };
    }''')
    page.route('https://vercel.com/api/blob/**', direct)
    page.route(endpoint, interrupt)
    assert 'no-store' in owner.request.get(base + '/studio').headers['cache-control']
    page.goto(base + '/studio')
    expect(page.get_by_role('heading', name='Media manager')).to_be_visible()
    page.locator('select').select_option('a'*32)
    picker = page.locator('input[type=file]')
    button = lambda name: page.get_by_role('button', name=name, exact=True)
    portrait = path.parent / 'portrait.jpg'
    exif = Image.Exif()
    exif[274] = 6
    exif[270] = 'private'
    Image.effect_noise((3000, 2000), 80).convert('RGB').save(portrait, quality=96, exif=exif)
    small = path.parent / 'small.png'
    Image.new('RGBA', (100, 50), 'teal').save(small)
    picker.set_input_files([portrait, small])
    expect(button('Retry')).to_be_enabled(timeout=20000)
    assert len(puts) == 2 and puts[1][1] == (100, 50), puts
    width, height = puts[0][1]
    assert height <= 1600 and abs(width - height * 2 / 3) <= 1, puts
    assert puts[0][0].stat().st_size <= 500000
    assert len(post({'action': 'library'}).json()['interrupted']) == 1
    button('Retry').click()
    expect(page.get_by_label('Caption 2')).to_be_enabled()
    assert len(puts) == 2
    picker.set_input_files([small])
    expect(page.get_by_role('status')).to_contain_text('Verified photos')
    assert len(puts) == 2
    picker.set_input_files({'name': 'bad.heic', 'mimeType': 'image/heic', 'buffer': b'not heic'})
    expect(page.locator('p[role=alert]')).to_contain_text('Most Compatible')
    button('Dismiss').click()
    button('Move up').last.click()
    button('Cover').first.click()
    page.get_by_label('Caption 2').fill('Inline <script> & caption')
    for width in [320, 390, 1024]:
        page.set_viewport_size({'width': width, 'height': 850})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        assert button('Save to draft').bounding_box()['height'] >= 44
        if os.environ.get('STUDIO_SCREENSHOTS'):
            page.evaluate('scrollTo(0,0)')
            page.screenshot(path=os.path.join(os.environ['STUDIO_SCREENSHOTS'], str(width) + '.png'), full_page=False)
    page.set_viewport_size({'width': 390, 'height': 850})
    mobile = base + '/media/' + puts[0][0].name
    assert public.request.get(mobile).status == 404
    assert owner.request.get(mobile).headers['content-type'] == 'image/jpeg'
    button('Save to draft').click()
    expect(page.get_by_role('status')).to_contain_text('Saved in Notion')
    assert public.request.get(mobile).status == 404
    # Stale media saves cannot undo a newer selection.
    assert post({'action': 'save', 'id': 'a'*32, 'revision': 'stale', 'items': []}).status == 409
    page.get_by_text('Preview ↗').click()
    expect(page.locator('.photo-frame img').first).to_have_attribute('src', '/media/' + puts[0][0].name)
    expect(page.locator('figcaption').filter(has_text='Inline <script>')).to_have_count(1)
    button('Publish').click()
    expect(page.get_by_role('status')).to_contain_text('Notion synced')
    assert public.request.get(mobile).ok
    page.get_by_text('Manage photos').click()
    expect(page.get_by_label('Caption 2')).to_have_value('Inline <script> & caption')
    button('Manage').click()
    button('Archive').last.click()
    expect(button('Archive')).to_have_count(1)
    assert public.request.get(mobile).ok
    page.get_by_text('Preview ↗').click()
    button('Unpublish').click()
    expect(page.get_by_role('status')).to_contain_text('Removed')
    assert public.request.get(mobile).status == 404
    page.goto(base + '/studio?id=' + 'b'*32)
    landscape = path.parent / 'landscape.webp'
    Image.new('RGB', (3600, 2400), 'orange').save(landscape)
    picker.set_input_files([landscape])
    expect(page.get_by_label('Caption 1')).to_be_enabled(timeout=15000)
    assert puts[-1][1] == (2400, 1600) and puts[-1][0].stat().st_size <= 1000000
    page.get_by_label('Caption 1').fill('Landscape')
    button('Save to draft').click()
    page.get_by_text('Preview ↗').click()
    expect(page.locator('.gallery-card')).to_have_count(2)
    page.locator('.gallery-card').last.click()
    expect(page.locator('#viewer-caption')).to_contain_text('Landscape')
    # An object with the allowed MIME header but invalid bytes is quarantined.
    fake = b'invalid image'
    bad = hashlib.sha256(fake).hexdigest()
    assert post({'action': 'reserve', 'hash': bad, 'size': len(fake), 'preset': 'blog'}).ok
    (path.parent / (bad + '.jpg')).write_bytes(fake)
    assert post({'action': 'confirm', 'hash': bad}).status == 409
    assert owner.request.get(base + '/media/' + bad + '.jpg').status == 404
    assert public.request.get(base + '/media/' + bad + '.jpg').status == 404
    assert all(item['hash'] != bad for item in post({'action': 'library'}).json()['items'])
    print('Media manager checks passed')
