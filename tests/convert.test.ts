import { it, expect } from 'vitest';
import {
  calculate,
  defaults,
  tables,
  swapped,
  stoneFields,
} from '../src/lib/calculator';
import {
  mixed,
  pounds,
  kg,
  densities,
  grams,
  ml,
  temperature,
  parse,
  fmt,
} from '../src/lib/convert';
const milk = densities.Milk,
  oil = densities['Olive oil'];
it.each([
  ['1,000', 1000],
  ['12,345,678.90', 12345678.9],
  [' +123,456 ', 123456],
  ['−1,234.5', -1234.5],
  ['1.5', 1.5],
  ['1000.5', 1000.5],
] as const)('parses UK number %s', (raw, n) => expect(parse(raw)).toBe(n));

it.each([
  '1,5',
  '1,00',
  '12,34,567',
  '1234,567',
  '1,,000',
  '1.5,000',
  ',500',
  '1,000,',
])('rejects misplaced commas in %s', (raw) => {
  expect(() => parse(raw)).toThrow(/decimal point .*thousands/);
});

it.each(['stone', 'liquid', 'ounce', 'jug', 'heat'] as const)(
  'uses UK numbers in both directions on %s',
  (id) => {
    for (const reverse of [false, true]) {
      const state = { ...defaults(id), reverse };
      const convert = (raw: string) => calculate({ ...state, raw });
      expect(convert('1,000')).toEqual(convert('1000'));
      expect(convert('1,000.5')).toEqual(convert('1000.5'));
      expect(() => convert('1,5')).toThrow(/decimal point/);
    }
  },
);

it('converts 1,000 lb to 71 st 6 lb', () => {
  expect(calculate({ ...defaults('stone'), raw: '1,000' }).main).toBe(
    '71 st 6 lb',
  );
});

it('allows blank pounds and carries extra stones in reverse', () => {
  const stone = { ...defaults('stone'), reverse: true, raw: '10' };
  expect(calculate({ ...stone, extra: '' }).main).toBe('140 lb');
  expect(calculate({ ...stone, extra: '29' }).detail).toContain('10 st 29 lb = 12 st 1 lb');
});

it('validates commas in reverse pounds and custom density', () => {
  const stone = { ...defaults('stone'), reverse: true, raw: '0' };
  const liquid = { ...defaults('liquid'), food: 'Custom' };
  expect(calculate({ ...stone, extra: '1,000' }).main).toBe('1000 lb');
  expect(calculate({ ...liquid, custom: '1,000' }).main).toBe('1000 kg');
  expect(() => calculate({ ...stone, extra: '1,5' })).toThrow(/decimal point/);
  expect(() => calculate({ ...liquid, custom: '1,5' })).toThrow(
    /decimal point/,
  );
});

it.each([
  ['½', '14.17 g'],
  ['2½', '70.87 g'],
  ['2 ½', '70.87 g'],
  ['1/2', '14.17 g'],
  ['2 1/2', '70.87 g'],
])('keeps ounce fraction %s working', (raw, expected) => {
  expect(calculate({ ...defaults('ounce'), raw }).main).toBe(expected);
  expect(() => parse(raw)).toThrow();
});

it.each([
  [-0, '0'],
  [-1e-12, '-0.000000000001'],
  [0.001234567, '0.001235'],
  [0.0049999, '0.005'],
  [0.005, '0.01'],
  [28.349523125, '28.35'],
  [0.001, '0.001'],
] as const)('keeps meaningful digits for %s', (n, display) =>
  expect(fmt(n)).toBe(display),
);
it('preserves tiny conversion results and real zero on a temperature swap', () => {
  expect(calculate({ ...defaults('jug'), raw: '0.001' }).main).toBe('0.001 ml');
  const reverse = swapped(defaults('heat'));
  expect(Number(reverse.raw)).toBe(temperature(0).k);
  expect(calculate(reverse).main).toBe('0 °F');
});
it('rejects invalid swaps without mutating the entry or direction', () => {
  const s = { ...defaults('ounce'), raw: '1,5' };
  expect(() => swapped(s)).toThrow(/decimal point/);
  expect(s).toEqual({ ...defaults('ounce'), raw: '1,5' });
});
it('carries a rounded stone remainder on swap and normalises whole stones', () => {
  expect(swapped({ ...defaults('stone'), raw: '13.999999' })).toMatchObject({
    raw: '1',
    extra: '0',
    reverse: true,
  });
  expect(stoneFields(8, 0)).toEqual({ raw: '8', extra: '0' });
  expect(swapped({ ...defaults('stone'), raw: '13.994' })).toMatchObject({
    raw: '0',
    extra: '13.994',
  });
});
it('carries rounded pounds at whole stone boundaries', () => {
  for (let st = 1; st <= 22; st++) {
    const boundary = pounds(st, 0);
    expect(mixed(boundary - 0.006)).toBe(`${st - 1} st 13.99 lb`);
    expect(mixed(boundary - 0.004)).toBe(`${st} st 0 lb`);
    expect(mixed(boundary)).toBe(`${st} st 0 lb`);
  }
});
it('converts half a stone to seven extra pounds', () => {
  expect(mixed(pounds(10.5, 0))).toBe('10 st 7 lb');
});
it('renders the default stone result and secondary values', () => {
  expect(calculate(defaults('stone'))).toMatchObject({
    main: '7 st 2 lb',
    detail: '7.1429 st · 45.36 kg',
  });
});
it.each([
  [100, '7 st 2 lb'],
  [140, '10 st 0 lb'],
  [150, '10 st 10 lb'],
  [13.999999, '1 st 0 lb'],
  [14, '1 st 0 lb'],
] as const)('splits %s pounds', (n, m) => expect(mixed(n)).toBe(m));
it('reverses stone', () => expect(pounds(7, 2)).toBe(100));
it.each([
  [kg(2, milk), 2.06],
  [kg(5, oil), 4.59],
  [kg(4, milk, 'UK pint'), 2.34],
  [kg(2.06, milk, 'L', true), 2],
  [kg(2, 1.5), 3],
  [kg(1, 1, 'UK gallon'), 4.55],
  [grams(1), 28.35],
  [grams(parse('2 1/2', true)), 70.87],
  [grams(5), 141.75],
  [grams(28), 793.79],
  [grams(100, 'oz', 1, true), 3.53],
  [grams(1, 'troy oz'), 31.1],
  [grams(1, 'UK fl oz', 1), 28.41],
  [grams(1, 'US fl oz', 1), 29.57],
  [ml(100, milk), 97.09],
  [ml(100, densities['Wheat flour']), 191.94],
  [ml(91.8, oil), 100],
  [temperature(0).k, 255.37],
  [temperature(32).k, 273.15],
  [temperature(-40).k, 233.15],
  [temperature(-459.67).k, 0],
  [temperature(0, true).f, -459.67],
])('rounds %s to %s', (n, target) => expect(Number(fmt(n))).toBe(target));
it.each([
  () => temperature(-460),
  () => temperature(-1, true),
  () => kg(-1, 1),
  () => ml(1, 0),
  () => grams(1, 'UK fl oz'),
  () => parse(''),
  () => parse('1/0', true),
  () => parse('1+2', true),
  () => parse('Infinity'),
])('rejects invalid input %s', (fn) => expect(fn).toThrow());
it('builds only the seven-row stone reference chart', () => {
  const charts = tables(defaults('stone'));
  expect(charts).toHaveLength(1);
  expect(charts[0].rows.map((row) => row[0])).toEqual(['14', '98', '100', '112', '140', '150', '180']);
  expect(charts[0].rows.map((row) => row[1])).toEqual([
    '1 st 0 lb',
    '7 st 0 lb',
    '7 st 2 lb',
    '8 st 0 lb',
    '10 st 0 lb',
    '10 st 10 lb',
    '12 st 12 lb',
  ]);
});
