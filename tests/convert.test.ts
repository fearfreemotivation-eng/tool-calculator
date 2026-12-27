import { it, expect } from 'vitest';
import {
  calculate,
  defaults,
  tables,
  swapped,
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
      if (id === 'stone' && reverse) {
        expect(convert('1,000')).toEqual(convert('1000'));
        for (const raw of ['1,000.5','1000.5','1,5']) expect(() => convert(raw)).toThrow('Enter a whole number of stones.');
        continue;
      }
      expect(convert('1,000')).toEqual(convert('1000'));
      expect(convert('1,000.5')).toEqual(convert('1000.5'));
      expect(() => convert('1,5')).toThrow(id === 'stone' ? /valid weight/ : /decimal point/);
    }
  },
);

it('converts 1,000 lb to 71 st 6 lb', () => {
  expect(calculate({ ...defaults('stone'), raw: '1,000' }).main).toBe(
    '71 st 6 lb',
  );
});

it('allows blank pounds and rejects out-of-range remainders in reverse', () => {
  const stone = { ...defaults('stone'), reverse: true, raw: '10' };
  expect(calculate({ ...stone, extra: '' }).main).toBe('140 lb');
  expect(() => calculate({ ...stone, extra: '29' })).toThrow('Enter extra pounds from 0 to less than 14.');
});

it('validates commas in reverse pounds and custom density', () => {
  const stone = { ...defaults('stone'), reverse: true, raw: '0' };
  const liquid = { ...defaults('liquid'), food: 'Custom' };
  expect(() => calculate({ ...stone, extra: '1,000' })).toThrow(/extra pounds/);
  expect(calculate({ ...liquid, custom: '1,000' }).main).toBe('1000 kg');
  expect(() => calculate({ ...stone, extra: '1,5' })).toThrow(/extra pounds/);
  expect(() => calculate({ ...liquid, custom: '1,5' })).toThrow(
    /decimal point/,
  );
});

it('uses the avoirdupois pound for regular ounces', () => {
  expect(grams(1)).toBe(28.349523125);
  expect(grams(16)).toBe(453.59237);
  expect(calculate({ ...defaults('ounce'), raw: '0.5' }).main).toBe('14.17 g');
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
it('preserves the exact weight on swap even if the display carries a stone', () => {
  expect(swapped({ ...defaults('stone'), raw: '13.999999' })).toMatchObject({
    raw: '0',
    extra: '13.999999',
    reverse: true,
  });
  expect(swapped({ ...defaults('stone'), raw: '112' })).toMatchObject({ raw: '8', extra: '0' });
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
    detail: '7.1429 st',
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
it('builds both stone charts from the converter', () => {
  for (const reverse of [false,true]) {
    const state = { ...defaults('stone'), reverse };
    const charts = tables(state);
    expect(charts).toHaveLength(1);
    const inputs = reverse ? [5,6,7,8,9,10,11,12,13,14,15,16,18,20]
      : [14,28,70,80,90,98,100,110,112,120,130,140,150,154,160,170,180,190,200,220,240,250,260,280,300];
    expect(charts[0].rows).toEqual(inputs.map(n => reverse ? [String(n), String(n*14)]
      : [String(n), Math.floor(n/14)+' st '+n%14+' lb', String(Number((n/14).toFixed(4)))]));
  }
});
it.each([
  [0,0,0],[14,1,0],[98,7,0],[100,7,2],[130,9,4],[140,10,0],[146.5,10,6.5],
  [150,10,10],[154,11,0],[157.5,11,3.5],[200,14,4],[260,18,8],[280,20,0],[300,21,6],
])('converts %s pounds both ways', (lb, st, rest) => {
  const state = { ...defaults('stone'), raw: String(lb) };
  expect(calculate(state).main).toBe(st + ' st ' + rest + ' lb');
  expect(calculate(swapped(state)).main).toBe(lb + ' lb');
});

it.each([
  ['0.000001', '0 st 0.000001 lb', '0 st'],
  ['0.0007', '0 st 0.0007 lb', '0.0001 st'],
  ['13.999999', '0 st 13.999999 lb', '1 st'],
  ['14.000001', '1 st 0.000001 lb', '1 st'],
  ['146.1', '10 st 6.1 lb', '10.4357 st'],
  ['1000000000', '71428571 st 6 lb', '71428571.4286 st'],
])('retains the precise weight at %s lb', (raw, main, detail) => {
  const state = { ...defaults('stone'), raw };
  expect(calculate(state)).toMatchObject({ main, detail });
  expect(swapped(swapped(state)).raw).toBe(raw);
});
it('validates both fields and the reference input limits', () => {
  const state = defaults('stone');
  expect(() => calculate({ ...state, raw: '0.1234567' })).toThrow('Use up to six decimal places.');
  expect(() => calculate({ ...state, raw: '1000000000.000001' })).toThrow(/1,000,000,000 lb/);
  for (const extra of ['-1', '14', 'abc', '13.0000001'])
    expect(() => calculate({ ...state, reverse: true, extra })).toThrow('Enter extra pounds from 0 to less than 14.');
});
