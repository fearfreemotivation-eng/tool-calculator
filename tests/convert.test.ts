import { it, expect } from 'vitest';
import { calculate, defaults, tables } from '../src/lib/calculator';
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
it('suppresses rounded negative zero', () => expect(fmt(-1e-12)).toBe('0'));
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
it('builds the stone reference chart', () =>
  expect(tables(defaults('stone'))[0].rows.map((row) => row[1])).toEqual([
    '1 st 0 lb',
    '7 st 0 lb',
    '7 st 2 lb',
    '8 st 0 lb',
    '10 st 0 lb',
    '10 st 10 lb',
    '12 st 12 lb',
  ]));
