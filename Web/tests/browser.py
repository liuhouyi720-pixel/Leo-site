"""Run from Web after npm run build, with Python Playwright and Chromium installed."""
import base64
import json
import os
import shutil
import subprocess
import tempfile
import time
import urllib.parse
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

base = 'http://localhost:3271'
preview = base + '/preview/' + 'a' * 32
article = base + '/article/test-essay-aaaaaaaa'


def run(browser, path):
    log = Path(str(path) + '.log')

    def writes():
        return [json.loads(line) for line in log.read_text().splitlines()] if log.exists() else []

    def uploaded_images():
        return [json.loads(line) for line in Path(str(path) + '.images').read_text().splitlines()]

    def check_sync(letter, live, first=False):
        event = writes()[-1]
        assert event['id'] == letter * 32 and event['live'] is live
        patch = event['patch']
        assert patch['Status']['select']['name'] == ('Published' if live else 'Draft')
        if first:
            assert patch['Date']['date']['start'] == event['date'] == datetime.now(timezone.utc).date().isoformat()
            assert patch['Slug']['rich_text'][0]['text']['content'].endswith('-' + letter * 8)
        if not live:
            assert set(patch) == {'Status'}
        return event

    def edit(body='First revision', **flags):
        path.write_text(json.dumps(dict(body=body, **flags)))

    def oauth():
        login = owner.request.get(base + '/api/cms/login?id=' + 'a' * 32, max_redirects=0)
        params = urllib.parse.parse_qs(urllib.parse.urlsplit(login.headers['location']).query)
        assert params['code_challenge_method'] == ['S256']
        return page.goto(base + '/api/cms/callback?code=test&state=' + params['state'][0])

    public = browser.new_context()
    request = public.request
    assert request.post(base + '/api/cms/publish', data={}).status == 403
    assert request.get(preview, max_redirects=0).status == 307
    assert request.get(article).status == 404
    for route in ['/', '/projects', '/my-experience', '/gallery', '/perspectives', '/article/follow-my-heart?lang=zh']:
        assert request.get(base + route).ok, route
    owner = browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True)
    page = owner.new_page()
    page.on('dialog', lambda dialog: dialog.accept())
    edit(denied=True)
    assert oauth().status == 403
    edit()
    oauth()
    assert 'no-store' in owner.request.get(preview).headers['cache-control']
    expect(page.locator('#article-content')).to_contain_text('Nested child')
    expect(page.locator('#article-content')).to_contain_text('Page two')
    assert page.locator('#article-content script').count() == 0
    image = page.locator('.photo-frame img').first
    image.scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('.photo-frame img').naturalWidth > 0")
    media = base + image.get_attribute('src')
    assert request.get(media).status == 404
    assert 'Test essay' not in request.get(base + '/gallery').text()
    assert owner.request.post(base + '/api/cms/publish', data={}, headers={'Origin': 'https://example.org'}).status == 403

    def press(name, feedback):
        button = page.get_by_role('button', name=name, exact=True)
        assert button.bounding_box()['height'] >= 44
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        with page.expect_response(lambda r: r.url == base + '/api/cms/publish') as response:
            button.click()
        expect(page.locator('aside[aria-label="Publishing"] p')).to_contain_text(feedback, timeout=10000)
        return response.value

    edit('Unreviewed')
    press('Publish', 'Draft changed')
    assert request.get(article).status == 404
    edit(failActivation=True)
    response = press('Publish', 'Publication interrupted')
    assert response.status == 409 and response.json()['code'] == 'CATALOG_CONFLICT'
    expect(page.get_by_role('status')).to_contain_text(response.json()['ref'])
    edit(denyActivation=True)
    response = press('Publish', 'Vercel Blob denied access')
    assert response.status == 502 and response.json()['code'] == 'BLOB_ACCESS'
    assert response.json()['stage'] == 'catalog.activate'
    assert not writes() and request.get(article).status == 404
    edit()
    press('Publish', 'Published successfully')
    first_date = check_sync('a', True, first=True)['date']
    expect(page.get_by_role('status')).to_contain_text('Notion synced')
    assert request.get(media).ok and request.get(media + '?size=640').ok
    assert 'Test essay' in request.get(base + '/perspectives').text()
    # Repeated preview, failed attempts and successful publication stored one
    # optimized WebP per photo, including the cover and inline photo.
    photos = uploaded_images()
    assert len(photos) == 2
    assert all(p['size'] < 1_000_000 and p['format'] == 'WEBP' and '-640' not in p['key'] for p in photos)
    previous_writes = writes()
    edit('Broken draft', corrupt=True)
    response = press('Update', 'Cannot read this photo')
    assert response.json()['stage'] == 'draft.review'
    assert 'First revision' in request.get(article).text() and request.get(media).ok
    assert writes() == previous_writes and uploaded_images() == photos
    edit(oversized=True)
    response = press('Update', 'Snapshot photo missing or oversized')
    assert response.json()['stage'] == 'snapshot.verify'
    assert writes() == previous_writes and uploaded_images() == photos
    assert 'First revision' in request.get(article).text() and request.get(media).ok
    edit()
    # A Perspectives publication alone supplies both images to either Gallery layout.
    viewer = public.new_page()
    for width, height, layout in [(390, 844, 'Stack'), (1440, 900, 'Grid')]:
        viewer.set_viewport_size({'width': width, 'height': height})
        viewer.goto(base + '/gallery')
        viewer.get_by_role('button', name=layout, exact=True).click()
        cards = viewer.get_by_role('button', name='View photo: Test essay', exact=True)
        expect(cards).to_have_count(2)
        cards.first.click()
        expect(viewer.locator('#viewer-image')).to_have_attribute('src', urllib.parse.urlsplit(media).path)
        expect(viewer.locator('.source-link')).to_have_attribute('href', urllib.parse.urlsplit(article).path)
        viewer.keyboard.press('ArrowRight')
        expect(viewer.locator('#viewer-caption')).to_have_text('On the beach')
        viewer.get_by_role('link', name='Read article').click()
        expect(viewer).to_have_url(article)
        expect(viewer.locator('#article-content')).to_contain_text('First revision')
    viewer.close()
    edit('Next revision', date='2024-06-07', fail=True)
    page.reload()
    expect(page.locator('#article-content')).to_contain_text('Next revision')
    response = press('Update', 'Could not confirm')
    assert response.status == 502 and response.json()['code'] == 'NOTION_SYNC'
    assert 'First revision' in request.get(article).text()
    before_failure = writes()
    edit('Next revision', failActivation=True)
    press('Update', 'Publication interrupted')
    assert writes() == before_failure
    assert 'First revision' in request.get(article).text()
    edit('Next revision', mismatch=True)
    response = press('Update', 'Publication interrupted')
    assert response.status == 409 and response.json()['stage'] == 'catalog.read'
    assert writes() == before_failure and 'First revision' in request.get(article).text()
    edit('Next revision', lostReply=True)
    press('Update', 'Published successfully')
    assert len(writes()) == len(before_failure) + 1
    assert check_sync('a', True)['date'] == '2024-06-07'
    assert 'Next revision' in request.get(article).text()
    edit('Next revision')
    page.set_viewport_size({'width': 1440, 'height': 900})
    press('Roll back', 'restored')
    assert check_sync('a', True)['patch']['Date']['date']['start'] == first_date
    assert 'First revision' in request.get(article).text()
    press('Unpublish', 'Removed')
    check_sync('a', False)
    assert request.get(article).status == request.get(media).status == 404
    assert 'Test essay' not in request.get(base + '/perspectives').text()
    assert 'Test essay' not in request.get(base + '/gallery').text()
    page.set_viewport_size({'width': 390, 'height': 844})
    page.goto(base + '/preview/' + 'b' * 32)
    expect(page.locator('.gallery-card')).to_have_count(1)
    page.locator('.gallery-card').first.click()
    expect(page.locator('#viewer-caption')).to_contain_text('Photo caption')
    page.get_by_role('button', name='Close', exact=True).click()
    edit(conflictOnce=True)
    previous_writes = len(writes())
    press('Publish', 'Published successfully')
    assert len(writes()) == previous_writes + 1
    edit()
    check_sync('b', True, first=True)
    assert 'Test gallery' in request.get(base + '/gallery').text()
    assert len(uploaded_images()) == 3
    assert uploaded_images()[-1]['format'] == 'WEBP'
    assert uploaded_images()[-1]['size'] < 1_000_000
    press('Unpublish', 'Removed')
    check_sync('b', False)
    assert 'Test gallery' not in request.get(base + '/gallery').text()
    page.set_viewport_size({'width': 360, 'height': 800})
    edit('One sentence from a phone.')
    page.goto(base + '/preview/' + 'd' * 32)
    expect(page.locator('#article-content')).to_contain_text('One sentence from a phone.')
    press('Publish', 'Published successfully')
    check_sync('d', True, first=True)
    page.reload()
    press('Update', 'Published successfully')
    assert set(check_sync('d', True)['patch']) == {'Status'}
    assert page.get_by_role('button', name='Roll back').count() == 0
    assert 'Test note' not in request.get(base + '/gallery').text()
    assert 'One sentence from a phone.' in request.get(base + '/article/test-note-dddddddd').text()
    previous_writes = len(writes())
    edit('One sentence from a phone.', concurrentUpdate='d' * 32)
    response = press('Unpublish', 'Publication changed or busy')
    assert response.status == 409 and response.json()['stage'] == 'catalog.read'
    assert len(writes()) == previous_writes and request.get(base + '/article/test-note-dddddddd').ok
    edit('One sentence from a phone.')
    page.reload()
    press('Unpublish', 'Removed')
    check_sync('d', False)
    print('Desktop and mobile CMS checks passed')


with tempfile.TemporaryDirectory() as tmp, sync_playwright() as playwright:
    state = Path(tmp) / 'state.json'
    state.write_text('{}')
    # The SDK reads the expiry before sending the test credential to the mock store.
    claims = base64.urlsafe_b64encode(json.dumps({'exp': int(time.time()) + 3600}).encode()).decode().rstrip('=')
    env = dict(os.environ, CMS_TEST_FILE=str(state), CMS_ORIGIN=base, CMS_SECRET='a'*48,
               CMS_OWNER_ID='1', CMS_GITHUB_CLIENT_ID='test', CMS_GITHUB_CLIENT_SECRET='test',
               NOTION_TOKEN='test', NOTION_ARTICLES_ID='1'*32, NOTION_GALLERY_ID='2'*32,
               BLOB_STORE_ID='store_test', VERCEL_OIDC_TOKEN=f'test.{claims}.mock')
    env.pop('BLOB_READ_WRITE_TOKEN', None)
    server = subprocess.Popen(['node', '--import', './tests/services.mjs', 'node_modules/next/dist/bin/next',
                               'start', '-H', '127.0.0.1', '-p', '3271'], env=env)
    try:
        browser = playwright.chromium.launch(executable_path=shutil.which('chromium'))
        time.sleep(1)
        assert server.poll() is None
        run(browser, state)
    finally:
        server.terminate()
        server.wait()
