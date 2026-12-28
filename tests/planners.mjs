import assert from 'node:assert/strict';
import { path } from '../src/config.ts';
export const defaults = {
  rental: '£187,500',
  portion: '150 g',
  rise: '36.87°',
  ukMpg: '45.46 MPG',
};
export async function checkPlanner(p, id, shot = async () => {}) {
  const el = (s) => p.locator(s),
    fill = (k, v) => el('#' + k).fill(v),
    click = (k) => el('#' + k).press('Enter'),
    pick = (k, v) => el('#' + k).selectOption({ label: v }),
    txt = (k) => el('#' + k).innerText();
  const result = async (v) =>
    assert.equal(await txt('result'), v, id + ' ' + (await txt('error')));
  const invalid = async () => {
    await result('');
    assert(await el('#copy').isDisabled());
    assert(await el('#error').isVisible());
  };
  const open = (key) => el('#' + key + ' summary').press('Enter');
  const copy = async (v) => {
    await click('copy');
    await p.waitForFunction(() =>
      document.querySelector('#status').textContent.includes('✓'),
    );
    assert.equal(await p.evaluate(() => navigator.clipboard.readText()), v);
  };
  await result(defaults[id]);
  assert.equal(await el('h1').count(), 1);
  await shot('default');
  await copy(id === 'ukMpg' ? '45.46 UK MPG' : defaults[id]);
  await fill('amount', '');
  await invalid();
  await click('reset');
  await result(defaults[id]);
  assert(await el('#amount').evaluate((n) => n === document.activeElement));
  await open('working');
  assert((await txt('steps')).length > 32);
  if (id === 'rental') {
    assert.match(await txt('steps'), /209,454.55/);
    await shot('breakdown');
    await open('working');
    await open('rent-cover');
    assert.match(await txt('balance'), /418.75[\s\S]*5.76%/);
    await fill('cost0', '100');
    assert.match(await txt('balance'), /318.75/);
    await open('rent-cover');
    await open('scenarios');
    assert.equal(await el('#rates>*').count(), 5);
    assert.match(await txt('rates'), /£937.50/);
    await shot('rates');
    await open('scenarios');
    await fill('price', '400000');
    await result('£209,454.55');
    await open('adjust');
    await fill('ltv', '101');
    await invalid();
    await fill('ltv', '75');
    await fill('stress', '5');
    await fill('amount', '1250');
    await fill('price', '320000');
    assert.match(await txt('detail'), /Both limits/);
    await click('reset');
    await pick('mode', 'What will my monthly payments be?');
    await result('£781.25');
    await shot('interest-only');
    await fill('percent', '20');
    assert.equal(await el('#deposit').inputValue(), '50000');
    await fill('deposit', '250001');
    await invalid();
    await fill('deposit', '62500');
    assert.equal(await el('#percent').inputValue(), '25');
    await pick('repayment', 'Repayment');
    await result('£1,096.11');
    await shot('repayment');
    await fill('rate', '0');
    await result('£625.00');
    assert.equal(await el('#rates>*').count(), 3);
    await fill('years', '0');
    await invalid();
  } else if (id === 'portion') {
    await open('working');
    await el('[data-preset="3"]').click();
    await result('150 g');
    assert.equal(await el('#food').inputValue(), '3');
    await shot('rice');
    await pick('food', 'Dried pasta');
    await fill('amount', '4');
    await result('300 g');
    await fill('meals', '2');
    await result('600 g');
    await fill('meals', '1');
    await fill('amount', '20');
    await result('1.5 kg');
    await shot('group');
    await fill('amount', '8');
    await result('600 g');
    assert.equal(
      await el('#planner-chart tr[aria-current] th').innerText(),
      '8',
    );
    await open('shopping');
    await fill('pack', '500');
    await fill('pack-price', '1.50');
    assert.match(await txt('purchases'), /2 whole packs.*1 kg.*400 g.*£3.00/);
    await shot('packs');
    await fill('pack', '0');
    await result('600 g');
    await open('shopping');
    await open('additional');
    await pick('extra', '2 extra people');
    await result('750 g');
    await click('reset');
    await pick('food', 'Custom portion');
    await invalid();
    await fill('food-name', 'Stock');
    await pick('unit', 'ml');
    await fill('portion', '500');
    await result('1 litre');
    assert.match(await txt('planner-chart'), /Stock required/);
    await shot('custom');
    await fill('amount', '1.5');
    await invalid();
  } else if (id === 'rise') {
    await open('working');
    await fill('amount', '6');
    await fill('run', '8');
    assert.equal(await el('tr[aria-current] th').innerText(), '3 : 4');
    await shot('chart', '.guide-grid section:has(#planner-chart)');
    await fill('amount', '-6');
    await result('−36.87°');
    assert.equal(await el('tr[aria-current]').count(), 0);
    await shot('negative');
    await fill('amount', '0');
    await result('0°');
    await shot('flat');
    await fill('run', '0');
    await invalid();
    await fill('amount', '-1');
    await result('−90°');
    await fill('run', '-1');
    await invalid();
    await fill('amount', '100');
    await pick('vertical', 'mm');
    await fill('run', '1');
    await result('5.71°');
    await pick('mode', 'Find rise');
    await pick('format', 'Gradient (%)');
    await fill('known', '10');
    await result('100 mm');
    await shot('reverse');
    await pick('mode', 'Find run');
    await pick('format', 'Rise : Run');
    await fill('known', '1');
    await fill('den', '10');
    await result('1 m');
    await open('convert');
    assert.match(await txt('equivalents'), /5.71°/);
    await click('reset');
    await pick('places', '8');
    await result('36.86989765°');
  } else {
    await open('working');
    await click('odo');
    await result('45.46 MPG');
    await shot('odometer');
    await fill('end', '1');
    await invalid();
    await click('odo');
    await result('45.46 MPG');
    await open('cost');
    assert.match(await txt('spend'), /43.50.*14.5p.*14.50/);
    await shot('cost');
    await fill('pence', '0');
    assert.match(await txt('spend'), /£0.00/);
    await fill('pence', '');
    await result('45.46 MPG');
    await open('cost');
    await open('trips');
    for (const [i, v] of ['100', '10', '200', '25'].entries())
      await el('#records input[inputmode=decimal]').nth(i).fill(v);
    await click('add');
    assert.match(await txt('average'), /38.97 UK MPG/);
    await el('[data-remove]').last().click();
    await shot('fill-ups');
    await fill('amount', '0');
    await result('0 MPG');
    await fill('fuel', '0');
    await invalid();
    await fill('fuel', '-10');
    await invalid();
    await click('reset');
    await pick('distance-unit', 'km');
    await fill('amount', '482.8032');
    await result('45.46 MPG');
    await fill('amount', '1000000000000000');
    assert.doesNotMatch(await txt('result'), /NaN|Infinity/);
    await pick('mode', 'UK and US MPG Converter');
    await result('33.31 US MPG');
    await shot('converter');
    await click('swap');
    await result('40 UK MPG');
    await shot('reverse');
    assert.match(await txt('chart-link'), /^US MPG/);
    await pick('places', '6');
    assert.equal(await el('#mpg-input').inputValue(), '33.306967');
    await el('[data-preset="40"]').click();
    await result('48.037997 UK MPG');
    await copy('48.037997 UK MPG');
    for (let i = 0; i < 20; i++) await click('swap');
    await result('48.037997 UK MPG');
    assert.equal(await el('#mpg-input').inputValue(), '40');
    await fill('mpg-input', '-1');
    await invalid();
    assert(await el('#swap').isDisabled());
  }
  await click('reset');
  await result(defaults[id]);
  if (id !== 'rental') {
    assert.equal(await el('#chart-link').getAttribute('href'), '#caption-0');
    assert.equal(
      await el('#planner-chart tbody tr').count(),
      { portion: 11, rise: 20, ukMpg: 17 }[id],
    );
    const related = {
      portion: ['jug', 'gramCups', 'ounce', 'pints'],
      rise: ['patio', 'angle', 'sqm', 'linear'],
      ukMpg: ['mpg', 'knots', 'yards'],
    };
    assert.deepEqual(
      await el('main .cards a').evaluateAll((as) => as.map((a) => a.pathname)),
      related[id].map(path),
    );
  }
}
