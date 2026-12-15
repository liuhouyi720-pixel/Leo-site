// Run against a local HTTP preview with Playwright on NODE_PATH.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { tmpdir } = require('node:os');
const path = require('node:path');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH, headless: true});
  try {
    for (const width of [1440, 390, 320]) {
      const page = await browser.newPage({viewport: {width, height: width === 1440 ? 900 : 844}});
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
      const go = p => page.goto(base + '/' + p, {waitUntil: 'domcontentloaded'});
      const fits = async label => {
        assert.equal(await page.locator('h1').count(), 1, label);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + ' horizontal overflow at ' + width);
      };
      await go(''); await page.locator('.writing-card').first().waitFor();
      assert.equal(await page.locator('.writing-card').count(), 4);
      await fits('Home');
      await page.screenshot({path:path.join(tmpdir(), 'leo-portfolio-' + width + '.png')});
      await go('who-am-i.html'); await fits('About');
      assert.equal(await page.locator('#contact-me a[href^="mailto"]').getAttribute('href'), 'mailto:liuhy0720@outlook.com');
      await go('my-experience.html'); await fits('Experience');
      await page.getByRole('link', {name: 'Visit my personal gallery'}).click();
      await fits('Personal gallery');
      const photo = page.locator('.gallery-card').first();
      await photo.waitFor();
      assert.equal(await page.locator('.gallery-card').count(), 21);
      assert(await page.locator('.nav-links a[aria-current="page"]').innerText() === 'Gallery');
      await photo.click(); await page.locator('dialog[open]').waitFor();
      await page.keyboard.press('ArrowRight'); assert.match(await page.locator('#viewer-count').innerText(), /^2 \/ /);
      await page.keyboard.press('Escape'); assert.equal(await page.locator('dialog[open]').count(), 0);
      assert(await photo.evaluate(el => document.activeElement === el));
      await go('projects.html'); await page.locator('.work-card').first().waitFor();
      await fits('Projects'); await page.getByRole('button', {name: /Voice AI/}).click();
      assert.equal(await page.locator('.work-card').count(), 1);
      await page.locator('.project-details summary').click(); assert(await page.getByText('Historical race data', {exact:true}).isVisible());
      await go('perspectives.html'); await page.getByRole('button', {name:'View more essays'}).click();
      assert(await page.locator('.writing-card').count() > 4); await fits('Perspectives');
      await go('article.html?id=before-argentina-england-2026&lang=fr'); await page.waitForURL('**/fr.html');
      assert.equal(await page.locator('html').getAttribute('lang'), 'fr'); await fits('French essay');
      await page.locator('.article-language-link[lang="en"]').click(); await fits('English essay');
      assert.equal(await page.locator('html').getAttribute('lang'), 'en');
      await go('notes/index.html'); await page.waitForURL('**/perspectives.html');
      for (const project of ['healthcare-case-competition', 'green-ma-thesis']) {
        await go('projects/' + project + '/'); await fits(project);
        assert(await page.locator('.footer-name').isVisible());
      }
      const pdf = await page.request.get(base + '/Houyi-Liu-Resume.pdf'); assert.equal(pdf.status(), 200);
      assert.deepEqual(errors, []);
      console.log(width + 'px: pages, gallery, project filters, writing, redirects, PDF passed');
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
