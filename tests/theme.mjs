import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'astro';
import { ids, path, info, categories } from '../src/config.ts';

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
try {
  const page = await browser.newPage({
    baseURL: 'http://127.0.0.1:' + server.port,
    viewport: { width: 320, height: 640 },
    colorScheme: 'dark',
  });
  const toggle = page.locator('#theme');
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.goto('/');
  const dark = await background();
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  await toggle.click();
  const light = await background();
  assert.notEqual(light, dark);
  await page.reload();
  assert.equal(await background(), light);
  await page.emulateMedia({ colorScheme: 'light' });
  await toggle.press('Space');
  const routes = ['/', '/404.html', ...Object.keys({...categories, ...info}).map(key => '/' + key + '/'), ...ids.map(path)];
  for (const route of routes) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await background(), dark, route);
    for (const width of [320, 390, 640, 1024, 1440]) {
      await page.setViewportSize({ width, height: 768 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route + ' at ' + width);
      if (width < 640) assert((await page.locator('header').boundingBox()).height <= 56, route);
    }
  }
  console.log('Theme switching, persistence and dark layouts passed on', routes.length, 'pages');
} finally {
  await browser.close();
  await server.stop();
}
