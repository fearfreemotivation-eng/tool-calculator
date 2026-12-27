import assert from 'node:assert/strict';
import { preview } from 'astro';
import { chromium } from 'playwright';
import { path } from '../src/config.ts';

const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] });
  page.setDefaultTimeout(4000);
  const el = selector => page.locator(selector);
  const text = async selector => (await el(selector).textContent()).replaceAll('\u00a0', ' ');
  const input = el('#amount');
  const swap = () => el('#swap').press('Enter');
  const paste = async value => {
    await page.evaluate(v => navigator.clipboard.writeText(v), value);
    await input.selectText();
    await input.press('Control+v');
  };
  await page.goto('http://127.0.0.1:' + server.port + path('heat'));
  await page.evaluate(() => document.fonts.ready);
  const title = await page.title();
  const canonical = await el('link[rel=canonical]').getAttribute('href');
  assert.equal(title, 'Fahrenheit to Kelvin – Instant Converter & Formula');
  assert.equal(await el('h1').count(), 1);
  assert.deepEqual(await el('nav[aria-label="Useful links"] a').evaluateAll(links =>
    links.map(link => link.getAttribute('href'))), ['#guide','#caption-0','#reverse-example','/temperature/']);
  assert.equal(await text('#detail'), '−17.78 °C');
  assert(await el('#steps').isHidden());
  await el('#show-steps').press('Space');
  await input.fill('36');
  assert.match(await text('#steps'), /36 − 32 = 4.*4 × 5\/9 ≈ 2.22 °C.*2.22 \+ 273.15 ≈ 275.37 K/);
  await input.fill('68');
  assert.equal(await text('#result'), '293.15 K');
  assert.match(await text('#steps'), /20 \+ 273.15 = 293.15 K/);
  await input.fill('1');
  assert.equal(await text('#result'), '255.93 K');
  await input.fill('-40');
  assert.equal(await input.inputValue(), '-40');
  assert.equal(await text('tr[aria-current] th'), '−40');
  assert.equal(await text('#detail'), '−40 °C');
  assert.equal(await text('[data-preset="-40"]'), '−40');
  await paste('−40');
  assert.match(await text('#steps'), /\(−72\) × 5\/9 = −40 °C/);
  await el('#copy').click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), '233.15 K');
  await paste('3.2.1');
  assert.equal(await text('#error'), 'Enter a valid number.');
  assert.equal(await input.getAttribute('aria-invalid'), 'true');
  assert(await el('#copy').isDisabled());
  for (const id of ['result','detail','announcement','steps','status','fallback'])
    assert.equal(await text('#' + id), '');
  assert.equal(await el('tr[aria-current], [data-preset][aria-pressed=true]').count(), 0);
  await paste('-459.671');
  assert.equal(await text('#error'), 'Absolute zero is −459.67 °F. Enter this value or higher.');
  await paste('-459.67');
  assert.equal(await text('#result'), '0 K');
  assert.equal(await input.getAttribute('aria-invalid'), null);
  await input.fill('36.12345678');
  for (let i = 0; i < 10; i++) await swap();
  assert.equal(await input.inputValue(), '36.12345678');
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    for (const width of [320, 360, 375, 390, 768, 1366]) {
      await page.setViewportSize({ width, height: 768 });
      await el('#reset').click();
      assert.equal(await text('#result'), '255.37 K');
      assert(await el('#steps').isHidden());
      await el('#show-steps').press('Enter');
      const size = (await input.boundingBox()).width;
      for (const reverse of [false, true]) {
        if (reverse) await swap();
        assert.equal(await page.title(), title);
        assert.equal(await el('link[rel=canonical]').getAttribute('href'), canonical);
        assert.equal(await text('h1'), 'Fahrenheit to Kelvin Converter');
        assert.equal(await el('#sign').isHidden(), reverse);
        assert.equal(await el('#amount-help').isHidden(), reverse);
        if (reverse) assert((await input.boundingBox()).width > size);
        assert.deepEqual(await el('thead th').allTextContents(), reverse ? ['K','°F','°C'] : ['°F','K','°C']);
        assert.deepEqual(await el('tbody th').evaluateAll(cells => cells.map(cell => Number(cell.dataset.value))),
          reverse ? [0,100,200,233.15,250,255.37,273.15,293.15,298.15,300,310.15,373.15]
            : [-459.67,-40,0,1,32,50,59,68,77,98.6,100,212]);
        if (width < 768) assert((await el('#result').boundingBox()).y < (await el('#presets').boundingBox()).y);
        assert.doesNotMatch(await text('tbody'), /-\d/);
        assert.deepEqual(await el('tbody th').allTextContents(),
          await el('tbody th').evaluateAll(cells => cells.map(cell => cell.dataset.value.replace('-', '−'))));
        const values = reverse ? [0,273.15,293.15,300,373.15] : [-40,0,32,68,212];
        for (const value of values) {
          const button = el('[data-preset="' + value + '"]');
          await button.click();
          assert.equal(await button.getAttribute('aria-pressed'), 'true');
          assert.equal(await text('tr[aria-current] th'), String(value).replace('-', '−'));
          if (reverse && value === 0) assert.equal(await text('#result'), '−459.67 °F');
          if (reverse && value === 300) {
            assert.equal(await text('#result'), '80.33 °F');
            assert.match(await text('#steps'), /26.85 × 9\/5 = 48.33.*48.33 \+ 32 = 80.33 °F/);
          }
        }
        assert(await page.evaluate(() =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll('.reference-frame, td, th')].every(n => n.scrollWidth <= n.clientWidth) &&
          [...document.querySelectorAll('#calculator button')].every(n => !n.offsetWidth || (n.offsetWidth >= 44 && n.offsetHeight >= 44))));
        assert.equal(await text('#caption-0'), reverse ? 'Kelvin to Fahrenheit conversion chart' : 'Fahrenheit to Kelvin conversion chart');
        assert.equal(await text('#chart-link'), await text('#caption-0') + ' ↓');
        await el('#chart-link').click();
        assert(page.url().endsWith('#caption-0'));
      }
      console.log(colorScheme, width, 'passed');
    }
  }
} finally {
  await browser.close();
  await server.stop();
}
