import assert from 'node:assert/strict';
import { preview } from 'astro';
import { chromium } from 'playwright';
import { path } from '../src/config.ts';

const server = await preview({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(5000);
  const el = selector => page.locator(selector);
  const text = async selector => (await el(selector).textContent()).replaceAll('\u00a0', ' ');
  const input = el('#amount');
  const extra = el('#extra');
  const swap = () => el('#swap').press('Enter');
  const expectCopy = async (selector, value) => {
    await el(selector).press('Enter');
    await page.waitForFunction(v => navigator.clipboard.readText().then(s => s === v), value);
    assert.equal(await text('#status'), 'Copied');
    assert(await el('#copy-list').isHidden());
  };
  const response = await page.goto('http://127.0.0.1:' + server.port + path('stone'));
  assert.doesNotMatch(await response.text(), /Packed flour/);
  assert.equal(await page.title(), 'Lbs to Stones – Instant Weight Converter');
  assert.equal(await text('h1'), 'Pounds (lbs) to Stone Converter');
  assert.equal(await text('#detail'), '7.1429 st');
  assert.doesNotMatch(await text('#calculator'), /kg|kilograms/i);
  await expectCopy('#copy', '7 st 2 lb');
  await el('#copy-toggle').press('ArrowDown');
  assert.equal(await text(':focus'), 'Whole stones');
  await page.keyboard.press('Escape');
  assert(await el('#copy-list').isHidden());
  assert.equal(await el(':focus').getAttribute('id'), 'copy-toggle');
  for (const [part, value] of [['st','7'],['rest','2'],['decimal','7.1429']]) {
    await el('#copy-toggle').press('Enter');
    await expectCopy('[data-part="' + part + '"]', value);
  }
  await swap();
  await expectCopy('#copy', '100 lb');
  await input.fill('11');
  await extra.fill('3.5');
  await el('#show-steps').press('Space');
  assert.match(await text('#steps'), /11 × 14 = 154 lb.*154 \+ 3.5 = 157.5 lb/);
  assert.equal(await el('tr[aria-current]').count(), 0);
  async function invalid(field, value, message) {
    await field.fill(value);
    await el('#error').waitFor({state:'visible'});
    assert.equal(await text('#error'), message);
    assert.equal(await field.getAttribute('aria-invalid'), 'true');
    assert.equal(await field.getAttribute('aria-describedby'), 'error');
    for (const selector of ['#result','#detail','#steps','#announcement','#status'])
      assert.equal(await text(selector), '');
    for (const selector of ['#copy','#copy-toggle','#show-steps'])
      assert(await el(selector).isDisabled());
  }
  await invalid(extra, '14', 'Enter extra pounds from 0 to less than 14.');
  await extra.fill('0');
  await invalid(input, '3.5', 'Enter a whole number of stones.');
  await el('#reset').click();
  assert.equal(await text('#result'), '7 st 2 lb');
  assert(await el('#steps').isHidden());
  await invalid(input, '-5', 'Weight cannot be negative.');
  await invalid(input, '12a', 'Enter a valid weight in pounds.');
  await input.fill('');
  assert.equal(await text('#result'), '');
  await input.fill('130');
  assert.equal(await input.getAttribute('aria-invalid'), null);
  assert.equal(await text('[data-preset][aria-pressed=true]'), '130 lb');
  await el('#show-steps').click();
  assert.match(await text('#steps'), /130 ÷ 14 gives 9 whole stones.*9 × 14 = 126 lb.*130 − 126 = 4 lb remaining/);
  await input.fill('13.999999');
  assert.equal(await text('#detail'), '1 st');
  for (let i = 0; i < 5; i++) {
    await swap();
    assert.equal(await text('#result'), '13.999999 lb');
    await swap();
    assert.equal(await input.inputValue(), '13.999999');
  }
  for (const colorScheme of ['light','dark']) {
    await page.emulateMedia({ colorScheme });
    for (const width of [320,360,390,430,768,1366]) {
      await page.setViewportSize({ width, height: 640 });
      await el('#reset').click();
      await page.evaluate(() => window.scrollTo(0,0));
      for (const lb of ['13.999999', '999999999.999999']) {
        await input.fill(lb);
        for (let i = 0; i < 2; i++) {
          assert(await page.evaluate(() => [...document.querySelectorAll('#amount,#extra,#result')]
            .every(n => !n.clientWidth || n.scrollWidth <= n.clientWidth)), 'clipped ' + lb + ' at ' + width);
          await swap();
        }
      }
      await el('#reset').click();
      await page.evaluate(() => window.scrollTo(0,0));
      const result = await el('#result').boundingBox();
      assert(result.y + result.height <= 640);
      await el('#copy-toggle').click();
      const list = await el('#copy-list').boundingBox();
      assert(list.y + list.height <= (await el('#result').boundingBox()).y);
      assert(list.x >= 0 && list.x + list.width <= width);
      await el('#copy-toggle').press('Escape');
      await el('#show-steps').click();
      for (const reverse of [false,true]) {
        if (reverse) await swap();
        const values = reverse ? [7,10,12,14,18,20] : [100,130,150,200,260,280];
        assert.equal(await el('tbody tr').count(), reverse ? 14 : 25);
        assert.equal(await text('#chart-link'), reverse ? 'Stone to pounds chart ↓' : 'Pounds to stone chart ↓');
        assert.equal(await text('#caption-0'), reverse ? 'Stone to pounds conversion chart' : 'Pounds to stone conversion chart');
        for (const n of values) {
          const button = el('[data-preset="' + n + '"]');
          await button.click();
          assert.equal(await button.getAttribute('aria-pressed'), 'true');
          assert.equal(await text('tr[aria-current] th'), String(n));
          assert.equal(await text('#result'), reverse ? n*14 + ' lb' : Math.floor(n/14)+' st '+n%14+' lb');
        }
        const rows = await el('[data-preset]').evaluateAll(buttons =>
          new Set(buttons.map(b => b.offsetTop)).size);
        assert.equal(rows, width < 768 ? 2 : 1);
        assert(await page.evaluate(() =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll('#result,.reference-frame,td,th')].every(n => n.scrollWidth <= n.clientWidth) &&
          [...document.querySelectorAll('#calculator button')].every(n => !n.offsetWidth || n.offsetWidth >= 44 && n.offsetHeight >= 44)));
        await el('#chart-link').click();
        assert(page.url().endsWith('#caption-0'));
        await input.fill('abc');
        await el('#error').waitFor({state:'visible'});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await input.fill(reverse ? '10' : '150');
      }
      console.log(colorScheme, width, 'passed');
    }
  }
  await el('#reset').click();
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await el('#copy-toggle').click();
  await el('[data-part="decimal"]').click();
  assert.equal(await el('#fallback input').inputValue(), '7.1429');
  assert.equal(await el('#fallback input').evaluate(n => n === document.activeElement && n.selectionEnd === n.value.length), true);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.stop();
}
