"""Run from Web after npm run build, with Python Playwright and Chromium installed."""
import json
import os
import shutil
import subprocess
import tempfile
import time
import urllib.parse
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

base = 'http://localhost:3271'
preview = base + '/preview/' + 'a' * 32
article = base + '/article/test-essay-aaaaaaaa'


def run(browser, path):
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
    assert owner.request.post(base + '/api/cms/publish', data={}, headers={'Origin': 'https://example.org'}).status == 403

    def press(name, feedback):
        button = page.get_by_role('button', name=name, exact=True)
        assert button.bounding_box()['height'] >= 44
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        button.click()
        expect(page.locator('aside[aria-label="Publishing"] p')).to_contain_text(feedback, timeout=10000)

    edit('Unreviewed')
    press('Publish', 'Draft changed')
    assert request.get(article).status == 404
    edit()
    press('Publish', 'Published successfully')
    assert request.get(media).ok and request.get(media + '?size=640').ok
    assert 'Test essay' in request.get(base + '/perspectives').text()
    edit('Next revision', fail=True)
    page.reload()
    expect(page.locator('#article-content')).to_contain_text('Next revision')
    press('Update', 'Could not confirm')
    assert 'First revision' in request.get(article).text()
    edit('Next revision', failActivation=True)
    press('Update', 'Publication interrupted')
    assert 'First revision' in request.get(article).text()
    edit('Next revision')
    press('Update', 'Published successfully')
    assert 'Next revision' in request.get(article).text()
    page.set_viewport_size({'width': 1440, 'height': 900})
    press('Roll back', 'restored')
    assert 'First revision' in request.get(article).text()
    press('Unpublish', 'Removed')
    assert request.get(article).status == request.get(media).status == 404
    assert 'Test essay' not in request.get(base + '/perspectives').text()
    page.set_viewport_size({'width': 390, 'height': 844})
    page.goto(base + '/preview/' + 'b' * 32)
    expect(page.locator('.gallery-card')).to_have_count(1)
    page.locator('.gallery-card').first.click()
    expect(page.locator('#viewer-caption')).to_contain_text('Photo caption')
    page.get_by_role('button', name='Close', exact=True).click()
    press('Publish', 'Published successfully')
    assert 'Test gallery' in request.get(base + '/gallery').text()
    press('Unpublish', 'Removed')
    assert 'Test gallery' not in request.get(base + '/gallery').text()
    print('Desktop and mobile CMS checks passed')


with tempfile.TemporaryDirectory() as tmp, sync_playwright() as playwright:
    state = Path(tmp) / 'state.json'
    state.write_text('{}')
    env = dict(os.environ, CMS_TEST_FILE=str(state), CMS_ORIGIN=base, CMS_SECRET='a'*48,
               CMS_OWNER_ID='1', CMS_GITHUB_CLIENT_ID='test', CMS_GITHUB_CLIENT_SECRET='test',
               NOTION_TOKEN='test', NOTION_ARTICLES_ID='1'*32, NOTION_GALLERY_ID='2'*32,
               BLOB_READ_WRITE_TOKEN='vercel_blob_rw_test_local')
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
