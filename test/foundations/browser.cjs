// Read-only browser check of every written lesson and solution page. Supply an existing Playwright installation.
const { chromium } = require(process.env.BROWSER_QA_PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const catalog = require('../../src/content/lesson-walkthroughs/catalog.json');
const base = process.env.BROWSER_QA_ORIGIN || 'http://localhost:3000';
const out = process.env.BROWSER_QA_OUTPUT || '/tmp/skilled-walkthroughs-browser';
const languageKey = '@@skilled/preferred-language';
const pages = catalog.filter((page) => page.languages);
/** A concept is explained on its lesson page. A problem has a separate solution page. */
const pathOf = ({ lesson, kind }) => (kind ? `/course/${lesson}` : `/course/${lesson}/walkthrough`);

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const open = async (options) => {
    const context = await browser.newContext(options);
    await context.route('**/*', (route) =>
      route.request().url().startsWith(base) ? route.continue() : route.abort(),
    );
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(`${page.url()} ${error}`));
    page.on('console', (message) => {
      if (
        message.type() === 'error' &&
        /hydration|did not match|validateDOMNesting|unhandled/i.test(message.text())
      )
        errors.push(`${page.url()} ${message.text()}`);
    });
    return { context, page };
  };
  const fits = (page) =>
    page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  // These lessons are exercises, so their code waits behind a button that needs no login.
  const closed = ['/course/fix-this', '/course/pub-sub-and-event-driven-programming'];
  const openSolution = async (page, route) => {
    const solution = page.locator('details', { hasText: 'Show solution' });
    assert.equal(await solution.count(), closed.includes(route) ? 1 : 0, route);
    if (!closed.includes(route)) return;
    assert.equal(await solution.getAttribute('open'), null, `${route} starts closed`);
    await solution.locator('summary').first().click();
  };
  const saved = (page) => page.evaluate((key) => localStorage.getItem(key), languageKey);
  try {
    const { context, page } = await open({ viewport: { width: 320, height: 900 } });
    await context.addInitScript((key) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify('JAVA'));
    }, languageKey);
    for (const entry of pages) {
      const route = pathOf(entry);
      for (const width of [1440, 320]) {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(base + route, { waitUntil: 'networkidle' });
        assert.equal(response.status(), 200, route);
        assert.equal(await page.locator('h1').count(), 1, route);
        assert(await fits(page), `${route} is wider than ${width}`);
      }
      await openSolution(page, route);
      const tabs = page.locator(entry.languages.map((language) => `#${language}-tab`).join());
      assert.equal(await tabs.count(), entry.languages.length, route);
      const start = entry.languages.includes('java') ? 'java' : 'javascript';
      assert(await page.locator(`#${start}`).isVisible(), `${route} opens the saved language`);
      const lists = page.getByRole('tablist', { name: 'Programming language' });
      const shown = page.locator('[data-language-panel]:not([hidden])');
      assert.equal(await shown.count(), await lists.count(), `${route} shows one panel per list`);
      for (const tab of await tabs.all()) assert((await tab.boundingBox()).height >= 44, route);
      const last = entry.languages[entry.languages.length - 1];
      await page.locator(`#${last}-tab`).click();
      assert(await page.locator(`#${last}`).isVisible(), route);
      if (!entry.kind) assert.equal(await page.evaluate(() => location.hash), `#${last}`);
      assert(await fits(page), `${route} ${last}`);
      const expected = entry.languages.length > 2 ? last.toUpperCase() : 'JAVA';
      assert.equal(await saved(page), JSON.stringify(expected), route);
      await page.evaluate((key) => localStorage.setItem(key, JSON.stringify('JAVA')), languageKey);
      await page.evaluate(() => sessionStorage.clear());
      const duplicates = await page.evaluate(() => {
        const ids = Array.from(document.querySelectorAll('[id]'), (node) => node.id);
        return ids.filter((id, index) => ids.indexOf(id) !== index);
      });
      assert.deepEqual(duplicates, [], route);
      for (const href of await page
        .locator('nav[aria-label="On this page"] a')
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href'))))
        assert.equal(await page.locator(href).count(), 1, `${route} ${href}`);
    }
    // An old language address lands on that language's code.
    await page.goto(`${base}/course/arrays/rust`, { waitUntil: 'networkidle' });
    assert.equal(page.url(), `${base}/course/arrays#rust`);
    assert(await page.locator('#rust').isVisible());
    await page.locator('#rust-tab').focus();
    await page.keyboard.press('ArrowLeft');
    assert(await page.locator('#swift').isVisible());
    assert(await page.locator('#swift-tab').evaluate((node) => node === document.activeElement));
    await page.goto(`${base}/course/count-islands/walkthrough#python`, {
      waitUntil: 'networkidle',
    });
    await page.screenshot({ path: path.join(out, 'walkthrough-mobile.png'), fullPage: true });
    await context.close();

    const plain = await open({
      javaScriptEnabled: false,
      viewport: { width: 320, height: 900 },
    });
    for (const entry of pages) {
      const route = pathOf(entry);
      const response = await plain.page.goto(base + route, { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200);
      await openSolution(plain.page, route);
      for (const language of entry.languages)
        assert(await plain.page.locator(`#${language}`).isVisible(), `${route} ${language}`);
    }
    await plain.context.close();
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ pages: pages.length, errors: errors.length, out }));
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
