import assert from 'node:assert/strict';
import { path } from '../src/config.ts';

export async function checkSearch(browser, base) {
  for (const [route, phrases] of [
    [
      '/',
      [
        'Search tools or units',
        'Search tools, units or ingredients',
        'Convert units and calculate everyday figures in seconds. Explore free calculators for cooking, travel, dates, property, measurements and more.',
      ],
    ],
    [
      '/about/',
      [
        'ProperSums helps you work out everyday numbers',
        path('rental'),
        path('portion'),
        'Each guide explains the calculation and its assumptions.',
        'mailto:',
      ],
    ],
    [path('portion'), ['Choose a food']],
    [
      path('graduation'),
      [
        'Enter your course start date and duration to find out when you’ll graduate.',
        'Change June if your course ends in another month.',
      ],
    ],
    [path('rise'), ['>Rise Over Run Calculator</h1>']],
    [path('ukMpg'), ['>UK MPG Calculator</h1>']],
  ]) {
    const html = await (await fetch(base + route)).text();
    for (const phrase of phrases)
      assert(html.includes(phrase), route + ' ' + phrase);
  }
  const page = await browser.newPage();
  const errors = [];
  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  await staticPage.goto(base);
  assert.equal(
    await staticPage.locator('.finder section .tile:visible').count(),
    43,
  );
  await staticPage
    .locator('.finder section a[href="' + path('yards') + '"]')
    .click();
  assert.match(await staticPage.locator('#result').innerText(), /1.0936/);
  await staticPage.close();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  const el = (s) => page.locator(s);
  const query = async (text) => {
    await el('#search').fill(text);
    return el('[data-matches] a').first();
  };
  const layout = async () => {
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(
      await page.evaluate(() => {
        const small = [
          ...document.querySelectorAll(
            '.finder input,.finder button,.finder .tile,#calculator :is(button,select,input:not([type=checkbox]))',
          ),
        ]
          .filter(
            (e) => e.offsetWidth && (e.offsetHeight < 44 || e.offsetWidth < 44),
          )
          .map((e) => e.id || e.textContent);
        if (document.documentElement.scrollWidth > innerWidth)
          small.push('overflow');
        return small;
      }),
      [],
    );
  };
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    for (const width of [320, 360, 375, 390, 768, 1366]) {
      await page.setViewportSize({ width, height: width < 768 ? 640 : 850 });
      await page.goto(base);
      await page.evaluate(() => document.fonts.ready);
      assert(
        await el('#search').evaluate((input) => {
          const style = getComputedStyle(input);
          const canvas = document.createElement('canvas').getContext('2d');
          canvas.font = style.font;
          return (
            canvas.measureText(input.placeholder).width <=
            input.clientWidth -
              parseFloat(style.paddingLeft) -
              parseFloat(style.paddingRight)
          );
        }),
      );
      await query('oats');
      await layout();
      assert.equal(await el('[data-matches] a').count(), 4);
      if (width === 390)
        await page.screenshot({
          path: 'screenshots/search-' + colorScheme + '.png',
        });
      await page.goto(base + path('graduation'));
      await layout();
      const date = await el('#result').boundingBox();
      console.log(colorScheme, width, date.y, date.y + date.height);
      if (width === 320) {
        await page.screenshot({
          path: 'screenshots/graduation-' + colorScheme + '.png',
        });
        assert(date.y + date.height <= 620);
      }
      await el('#tab-calendar').click();
      await layout();
      assert.match(await el('#result').innerText(), /September/);
    }
  }
  await page.goto(base);
  await query('let to buy');
  await el('#search').press('ArrowDown');
  assert(
    await el('[data-comparison] a').evaluate(
      (a) => a === document.activeElement,
    ),
  );
  await page.keyboard.press('Enter');
  await page.waitForURL(base + path('rental') + '#let-to-buy');
  await el('#let-to-buy').waitFor();
  await page.goBack();
  await query('self employed mortgage');
  assert.equal(await el('[data-matches] a').count(), 0);
  await el('.finder button').click();
  assert.equal(await el('.finder section a.tile:visible').count(), 43);
  const link = await query('100 UK tons to kg');
  const popup = page.context().waitForEvent('page');
  await link.click({ modifiers: ['ControlOrMeta'] });
  const tab = await popup;
  await tab.waitForLoadState();
  assert.equal(await tab.locator('#type').inputValue(), '1');
  assert.match(await tab.locator('#result').innerText(), /101,604.69/);
  await tab.close();
  for (const [text, id, value, result] of [
    ['100 US tons to kg', 'tons', '100', '90,718.47'],
    ['100 tons to kg', 'tons', '100', '100,000'],
    ['1 ton in kg', 'tons', '1', '1,000'],
    ['50 knots to mph', 'knots', '50', '57.54'],
    ['0.2kg to lb', 'pounds', '0.2', '0.440925'],
    ['80 ml to cups', 'mlCups', '80', '0.32'],
    ['10 stone to kg', 'kilos', '10', '63.5'],
    ['2.5 stones to kg', 'kilos', '2.5', '15.88'],
    ['80 meters in yards', 'yards', '80', '87.4891'],
    ['0 f to kelvin', 'heat', '0', '255.37'],
    ['32 f to kelvin', 'heat', '32', '273.15'],
    ['1 kg to lb', 'pounds', '1', '2.20462'],
    ['60 degrees to radians', 'angle', '60', 'π'],
    ['28 lb to stone', 'stone', '28', '2'],
    ['48 hours to days', 'hoursToDays', '48', '2'],
    ['14 days to weeks', 'daysToWeeks', '14', '2'],
  ]) {
    const first = await query(text);
    assert.match(await first.getAttribute('href'), /#ps=/, text);
    if (id === 'yards') await first.click();
    else await first.press('Enter');
    await page.waitForURL(base + path(id));
    assert.equal(await el('#amount').inputValue(), value, text);
    assert(
      (await el('#result').innerText()).includes(result),
      text + ' ' + (await el('#result').innerText()),
    );
    if (id === 'kilos') {
      assert.equal(
        await el('#mode').inputValue(),
        value === '10' ? 'mixed' : 'decimal',
      );
      if (value === '10') assert.equal(await el('#lb').inputValue(), '0');
    }
    if (id === 'yards') {
      assert.match(await el('#steps').textContent(), /87.4891/);
      assert.match(await el('tbody tr[aria-current=true]').innerText(), /80/);
      await page.evaluate(() =>
        Object.defineProperty(navigator, 'clipboard', {
          value: {
            writeText: async () => {
              throw Error('denied');
            },
          },
        }),
      );
      await el('#copy').click();
      await el('#fallback').waitFor();
      assert.match(await el('#fallback').innerText(), /87.4891/);
      await el('#swap').click();
      assert.match(await el('#amount').inputValue(), /^87/);
      await el('#reset').click();
      assert.equal(await el('#amount').inputValue(), '1');
    }
    await page.goBack();
    assert.equal(page.url(), base + '/');
  }
  for (const hash of [
    '#ps=kg-lb:99',
    '#ps=m-yd:1e4',
    '#ps=m-yd:1234567890123',
    '#ps=m-yd:9%3Csvg%3E',
    '#caption-0',
  ]) {
    await page.goto(base + path('yards') + hash);
    assert.equal(await el('#amount').inputValue(), '1');
    assert.equal(new URL(page.url()).hash, hash);
    await page.goto(base);
  }
  await page.goto(base + path('yards'));
  await el('#amount').fill('23');
  await page.evaluate(() => {
    location.hash = 'ps=m-yd:47';
  });
  assert.equal(await el('#amount').inputValue(), '23');
  assert.deepEqual(errors, []);
  await page.close();
}
