import assert from 'node:assert/strict';
import { path, tools } from '../src/config.ts';

const expected = {
  sqm: '20 m²',
  tons: '1,000 kg',
  tonnes: '0.9842',
  yards: '1.0936 yd',
};
const peers = {
  sqm: ['area', 'linear', 'patio', 'yards'],
  tons: ['tonnes', 'pounds', 'weight', 'ounce'],
  tonnes: ['tons', 'pounds', 'ounce'],
  yards: ['linear', 'height', 'sqm'],
};

export async function checkNewTool(
  page,
  id,
  html,
  shot = async () => {},
  check = async () => {},
) {
  const el = (s) => page.locator(s);
  const click = (s) => el(s).click(),
    fill = (v, s = '#amount') => el(s).fill(v),
    sel = (s, v) => el(s).selectOption(String(v));
  const text = async (s) =>
    (await el(s).innerText()).replace(/\s+/g, ' ').trim();
  const output = async (v) => assert.equal(await text('#result'), v, id);
  const active =
    'table[aria-labelledby="caption-0"] tbody [aria-current=true] th';
  const copy = async (s, answer) => {
    await el(s).press('Enter');
    await page.waitForFunction(
      (key) => document.querySelector(key).textContent.includes('Copied'),
      s,
    );
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      answer,
    );
  };
  assert.equal(await text('h1'), tools[id].h1);
  assert.equal(await text('.intro'), tools[id].intro);
  assert.deepEqual(
    await el('main .cards a').evaluateAll((as) => as.map((a) => a.pathname)),
    peers[id].map(path),
  );
  const initial = await page.evaluate((h) => {
    const doc = new DOMParser().parseFromString(h, 'text/html');
    return [
      doc.querySelectorAll('article > details').length,
      doc.querySelectorAll('table[aria-labelledby="caption-0"] tbody tr')
        .length,
      doc.querySelector('#result').textContent.replace(/\s+/g, ' '),
    ];
  }, html);
  assert.deepEqual(initial, [
    6,
    id === 'sqm' ? 14 : id === 'yards' ? 24 : 21,
    expected[id],
  ]);
  await output(expected[id]);
  assert.equal(await el(active).count(), 1);
  await copy('#copy', id === 'tonnes' ? '0.9842 UK long tons' : expected[id]);
  if (id === 'tonnes') {
    await shot('copy-uk');
    await copy('#copy-second', '1.1023 US short tons');
    await shot('copy-us');
  }
  await click('#reset');
  if (id === 'sqm') {
    const shape = '.shape';
    const units = el('.unit');
    for (const key of [
      'cm',
      'ft',
      'in',
      'yd',
      'compound',
      'mm',
      'm',
      'yd',
      'm',
    ]) {
      await units.first().selectOption(key);
      await output('20 m²');
    }
    await units.first().selectOption('cm');
    await fill('500');
    await units.last().selectOption('mm');
    await fill('4000', '#width');
    await output('20 m²');
    await click('#reset');
    await sel(shape, 1);
    await output('25 m²');
    assert(await el('#width').isHidden());
    assert(await el('#presets').isHidden());
    await sel(shape, 2);
    await fill('4');
    await output('12.566371 m²');
    await sel('.method', 'Radius');
    await fill('2');
    await output('12.566371 m²');
    await check('circle');
    await shot('circle');
    await sel(shape, 3);
    await fill('6');
    await output('12 m²');
    await check('triangle');
    await shot('triangle');
    await click('#reset');
    await fill('2', '.quantity');
    await output('40 m²');
    await click('#reset');
    await click('#add');
    await output('20 m²');
    const rooms = el('.space-row');
    const vals = el('.dimension .value');
    await rooms.nth(0).locator('.room-name').fill('Living room');
    await rooms.nth(1).locator('.room-name').fill('Bedroom');
    await vals.nth(2).fill('4');
    assert(await el('#copy').isDisabled());
    await vals.nth(3).fill('3');
    await output('32 m²');
    await click('#subtract');
    await rooms.last().locator('.room-name').fill('Door');
    await vals.nth(4).fill('2');
    await vals.nth(5).fill('1');
    await output('30 m²');
    await click('#working summary');
    await check('rooms');
    await shot('rooms');
    await vals.nth(4).fill('33');
    assert(await el('#error').isVisible());
    assert(await el('#copy').isDisabled());
    await el('.remove').last().click();
    await output('32 m²');
    await click('#reset');
    await click('#cost summary');
    await sel('#waste', 10);
    await fill('15', '#price');
    assert.match(await text('#cost-results'), /22 m².*£330.00/);
    await check('cost');
    await shot('cost');
    await shot('education', '#square-grid');
    await sel('#waste', 'custom');
    await fill('-2', '#extra');
    assert(await el('#copy').isDisabled());
    await fill('0', '#extra');
    await fill('0', '#price');
    assert.match(await text('#cost-results'), /£0.00/);
    await fill('-1', '#price');
    assert(await el('#copy').isDisabled());
    await click('#reset');
    await fill('5.0000000001');
    assert.equal(await el(active).count(), 0);
  } else {
    const swap = () => el('#swap').press('Enter');
    if (id === 'tons') {
      await click('#more summary');
      await check('compare');
      await shot('compare');
      await sel('#type', 1);
      await output('1,016.05 kg');
      await shot('uk');
      await sel('#type', 2);
      await output('907.18 kg');
      await shot('us');
      await fill('100');
      await output('90,718.47 kg');
    } else {
      await click('#unit-bars summary');
      await check('bars');
      await shot('bars');
      if (id === 'tonnes') {
        await sel('#type', 2);
        await fill('10');
        await output('9.8421');
        assert.equal(await text('#second'), '11.0231');
      } else {
        await fill('80');
        await output('87.4891 yd');
        await click('#working summary');
        await shot('eighty');
        await shot('chart', 'section:has(> #caption-0)');
        await click('#working summary');
        await click('details:has(#difference) summary');
        await fill('100');
        assert.match(await text('#difference'), /8.56 m/);
        await fill('80');
      }
    }
    const original = await text('#result');
    for (let j = 0; j < 20; j++) await swap();
    await output(original);
    await swap();
    await check('reverse');
    await shot('reverse');
    assert.equal(
      await el('#chart-link').getAttribute('href'),
      '#' + (await el('section:has(> #caption-0)').getAttribute('id')),
    );
    assert.equal(await el('#presets button').count(), 6);
    await sel('#places', 6);
    await sel('#places', 2);
    assert.match(await el('#amount').inputValue(), /^\d+(\.\d{1,2})?$/);
    await fill(id === 'tons' ? '1000' : '1');
    if (id === 'tonnes') {
      await output('0.91 metric tonnes');
      await sel('#type', 1);
      await output('1.02 metric tonnes');
      await sel('#places', 10);
      await output('1.0160469088 metric tonnes');
    } else if (id === 'tons') {
      await output('1.1 US short tons');
      await sel('#type', 1);
      await output('0.98 UK long tons');
    } else {
      await output('0.91 m');
      await sel('#places', 4);
      await el('#presets button').last().click();
      await output('1,609.344 m');
    }
    assert.equal(await el(active).count(), 1);
    await click('#reset');
    await fill('1/2');
    assert.equal(await el(active).count(), 1);
    await fill('0.500000000001');
    assert.equal(await el(active).count(), 0);
    await fill('0.000000000000001');
    assert.match(await text('#result'), /[1-9]/);
    await fill('1/0');
    assert(await el('#copy').isDisabled());
    if (id === 'tonnes') assert(await el('#copy-second').isDisabled());
  }
  await click('#reset');
  await fill('-1');
  assert.equal(await text('#result'), '');
  assert(await el('#copy').isDisabled());
  await fill('1234567890123456789');
  await check('large');
  assert(await el('#copy').isEnabled());
  await click('#reset');
  await output(expected[id]);
  assert.equal(await el(active).count(), 1);
  await click('#working summary');
  await check('steps');
  assert((await text('#steps')).length > 35);
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
}
