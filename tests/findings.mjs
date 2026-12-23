// Run against the built Astro preview with node tests/findings.mjs.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { ids, path } from '../src/config.ts';

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const base = 'http://127.0.0.1:4321';
const viewport = { width: 360, height: 640 };
const p = await browser.newPage({
  viewport,
  permissions: ['clipboard-read', 'clipboard-write'],
});
const off = await browser.newPage({ viewport, javaScriptEnabled: false });
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
p.setDefaultTimeout(4000);
const $ = (s) => p.locator(s);
const open = async (id) => {
  await p.goto(base + path(id));
  await p.evaluate(() => document.fonts.ready);
  await $('#amount:enabled').waitFor();
};
const answer = async () =>
  (await $('#result').textContent()).replaceAll('\u00a0', ' ');
const click = (id) => $('#' + id).click();
const fill = (v) => $('#amount').fill(v);
const input = () => $('#amount').inputValue();
async function measure(label) {
  const data = await p.evaluate(() => {
    const bottom = (s) =>
      document.querySelector(s).getBoundingClientRect().bottom + scrollY;
    return {
      amount: bottom('.amount-row'),
      error: bottom('#error'),
      answer: bottom('#result'),
      panel: bottom('.answer'),
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  console.log(label, data);
  assert(
    data.amount <= 640 &&
      data.answer <= 640 &&
      data.error <= 640 &&
      data.overflow <= 0,
    label,
  );
}
try {
  for (const id of ids) {
    await open(id);
    await measure(id);
    await off.goto(base + path(id));
    assert.equal(
      await off.locator('#calculator :is(button,input,select):enabled').count(),
      0,
    );
    assert.equal(
      await off.locator('#result').textContent(),
      await $('#result').textContent(),
    );
    assert(await off.getByText(/Enable JavaScript/).isVisible());
    assert(await $('a[href="#caption-0"]').isVisible());
    assert.equal(
      await $('.scroll-hint').first().isVisible(),
      ['liquid', 'jug'].includes(id),
    );
    const original = await $('#swap').getAttribute('aria-label');
    const before = await input();
    assert.match(original, /Swap to convert/);
    const count = id === 'ounce' ? 6 : id === 'heat' ? 5 : 0;
    assert.equal(await $('[data-preset]:visible').count(), count);
    await click('swap');
    assert.notEqual(await $('#swap').getAttribute('aria-label'), original);
    assert.equal(await $('[data-preset]:visible').count(), 0);
    if (id === 'heat') {
      assert.equal(await input(), '255.37');
      assert.equal(await answer(), '0 °F');
    }
    if (id === 'ounce') {
      assert.equal(await input(), '28.35');
      assert.equal(await answer(), '1 oz');
    }
    await click('swap');
    assert.equal(await input(), before);
    assert.equal(await $('[data-preset]:visible').count(), count);
    await fill('1,5');
    assert(await $('#error').isHidden());
    assert(await $('#copy').isDisabled());
    assert.equal(await answer(), '');
    await click('swap');
    assert.equal(await input(), '1,5');
    assert.equal(await $('#swap').getAttribute('aria-label'), original);
    assert.match(await $('#error').innerText(), /decimal point/);
    await measure(id + ' comma');
    await click('reset');
    await fill('-460');
    await click('reset');
    assert.equal(await input(), before);
    if (id === 'stone') {
      await fill('13.999999');
      assert.equal(await answer(), '1 st 0 lb');
      await click('swap');
      assert.equal(await input(), '1');
      assert.equal(await $('#extra').inputValue(), '0');
      await click('swap');
      assert.equal(await input(), '13.999999');
      await click('reset');
      await click('swap');
      await $('#extra').fill('14');
      await p.keyboard.press('Tab');
      assert.equal(await input(), '8');
      assert.equal(await $('#extra').inputValue(), '0');
      assert.equal(await answer(), '112 lb');
      await $('#extra').fill('-3');
      await click('swap');
      assert.equal(await $('#extra').inputValue(), '-3');
      assert(await $('#error').isVisible());
    }
    if (id === 'heat') {
      for (const minus of ['−', '-']) {
        await fill(minus);
        assert(await $('#error').isHidden());
        await fill(minus + '40');
        await click('sign');
        assert.equal(await input(), '40');
      }
    }
    if (id === 'ounce') {
      for (const raw of ['½', '2½', '2 1/2']) {
        await fill(raw);
        assert.equal(await answer(), raw === '½' ? '14.17 g' : '70.87 g');
      }
      await fill('2');
      await $('[data-insert]').first().click();
      await p.keyboard.type('1');
      await $('[data-insert="/"]').click();
      assert(await $('#error').isHidden());
      await p.keyboard.type('2');
      assert.equal(await input(), '2 1/2');
      assert.equal(await answer(), '70.87 g');
      await click('reset');
      await $('#mode').selectOption('fluid');
    }
    if (['jug', 'liquid', 'ounce'].includes(id)) {
      for (const region of id === 'ounce' ? ['UK fl oz', 'US fl oz'] : ['']) {
        if (region) await $('#region').selectOption(region);
        if (id === 'jug') await $('[data-food=Custom]').click();
        else await $('#food').selectOption('Custom');
        assert(await $('#density-help').isVisible());
        await $('#custom').fill('1.5');
        await measure(id + ' ' + region + ' custom');
        await $('#custom').fill('1,5');
        assert(await $('#error').isHidden());
        const unit = await $('#unit').textContent();
        await click('swap');
        assert.equal(await $('#unit').textContent(), unit);
        assert.equal(await $('#custom').inputValue(), '1,5');
        assert.equal(await $('#custom').getAttribute('aria-invalid'), 'true');
        assert.match(await $('#error').innerText(), /decimal point.*thousands/);
        assert(await $('#error').isVisible());
        await measure(id + ' ' + region + ' longest density error');
        await $('#custom').fill('1.5');
        assert(await $('#error').isHidden());
      }
    }
  }
  await open('jug');
  await fill('0.001');
  await click('copy');
  await $('#copy.copied').waitFor();
  assert.equal(
    await p.evaluate(() => navigator.clipboard.readText()),
    '0.001 ml',
  );
  await p.waitForTimeout(180);
  await p.mouse.down();
  await p.waitForTimeout(180);
  assert.equal(
    await $('#copy').evaluate((e) => getComputedStyle(e).backgroundColor),
    'rgb(227, 247, 239)',
  );
  await p.mouse.up();
  for (const url of ['/', '/404.html']) {
    await p.goto(base + url);
    for (const [q, n] of [
      ['g', 2],
      ['K', 1],
      ['l', 1],
      ['°F', 1],
      ['pints', 1],
      ['lbs', 1],
      ['milk', 2],
      ['notfound', 0],
    ]) {
      await $('#search').fill(q);
      assert.equal(await $('[data-search]:visible').count(), n, q);
      assert.equal(
        await $('.finder [role=status]').textContent(),
        n === 1 ? '1 converter found' : n + ' converters found',
      );
    }
  }
  assert.deepEqual(errors, []);
  console.log('Calculator regressions passed');
} finally {
  await browser.close();
}
