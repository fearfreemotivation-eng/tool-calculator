import { assert, test } from 'vitest';
import { path, type ToolId } from '../src/config';
import { createSearch } from '../src/lib/search';
import { searchIndex } from '../src/lib/searchIndex';
import aliasesByPath from '../src/lib/aliases.json';
const match = createSearch(searchIndex);
test('published phrases and safe numeric conversions', () => {
  for (const [q, slug, amount] of [
    ['50 knots to mph', 'knots-to-mph', '50'],
    ['0.2kg to lb', 'kg-to-lb', '0.2'],
    ['80 ml to cups', 'ml-to-cups', '80'],
    ['10 stone to kg', 'stones-to-kg', '10'],
    ['1 ton in kg', 'tons-to-kg', '1'],
    ['100 tons to kg', 'tons-to-kg', '100'],
    ['100 UK tons to kg', 'tons-to-kg', '100'],
    ['1 kg to lb', 'kg-to-lb', '1'],
    ['calculator kg to stones and pounds', 'kg-to-stone-and-pounds'],
    ['how many gigabytes in a terabyte', 'terabytes-to-gigabytes'],
    ['80 meters in yards', 'metres-to-yards', '80'],
    ['0 f to kelvin', 'fahrenheit-to-kelvin', '0'],
    ['25 extra time calculator', 'exam-extra-time-calculator'],
    ['m2 calculator', 'square-metres-calculator'],
    ['100lb in stone', 'pounds-to-stone', '100'],
  ] as const) {
    const top = match(q)[0];
    assert.ok(top?.path.endsWith('/' + slug + '/'), q + JSON.stringify(top));
    assert.equal(top.prefill?.amount, amount, q);
  }
  for (const q of [
    'let to buy',
    'self employed mortgage calculator',
    '',
    'let to buy calculator mortgage',
  ])
    assert.deepEqual(match(q), []);
  for (const q of [
    '-50 knots to mph',
    '50 to 60 knots to mph',
    '1/2 kg to lb',
    '1e3 kg to lb',
    '1,5kg to lb',
    '0.2 kg to lb <b>',
  ])
    assert.ok(!match(q).some((x) => x.prefill));
  for (const [path, aliases] of Object.entries(aliasesByPath))
    for (const a of aliases) assert.equal(match(a)[0]?.path, path, a);

  assert.equal(
    match('flour grams to ml')[0].path,
    '/kitchen-cooking/grams-to-ml/',
  );
});

test('ingredient discovery respects the tool registries', () => {
  const kitchen = ['jug', 'fluidOz', 'gramCups'];
  const cases = {
    oats: [...kitchen, 'portion'],
    honey: [...kitchen, 'liquid'],
    flour: [...kitchen, 'ounce'],
    sugar: kitchen,
    butter: kitchen,
    milk: [...kitchen, 'liquid', 'ounce', 'pints'],
    oil: [...kitchen, 'liquid', 'ounce'],
    pasta: ['portion'],
  };
  for (const [term, ids] of Object.entries(cases)) {
    assert.deepEqual(
      match(term)
        .map((r) => r.path)
        .sort(),
      ids.map((id) => path(id as ToolId)).sort(),
      term,
    );
    assert.isFalse(match('50 ' + term).some((r) => !!r.prefill));
  }
});
test('prefixes, abbreviations and ambiguous inputs', () => {
  for (const [term, id] of [
    ['kilo', 'pounds'],
    ['knot', 'knots'],
    ['gram', 'jug'],
    ['gra', 'jug'],
    ['kilogr', 'pounds'],
    ['°F', 'heat'],
  ] as const)
    assert.ok(
      match(term).some((r) => r.path === path(id)),
      term,
    );
  assert.equal(match('how many gb in one tb')[0].path, path('tbToGb'));
  for (const term of [
    '50 mph to knots',
    '2 from kg to lb',
    '1 kg per lb',
    '25% extra time',
    '16 birthday',
    '2007',
    '5 lb and stone',
    '9999999999999 kg to lb',
    '2.5 kg to lb or stone',
    '1.2.3 kg to lb',
    '7 kg lb',
    '10 kg into lb into st',
  ])
    assert.isFalse(
      match(term).some((r) => !!r.prefill),
      term,
    );
});
