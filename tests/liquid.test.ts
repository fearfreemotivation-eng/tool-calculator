import { expect, it } from 'vitest';
import { calculate, defaults, swapped, tables } from '../src/lib/calculator';

const initial = defaults('liquid');

it.each([
  ['Water', '1', 1],
  ['Milk', '5', 5.15],
  ['Olive oil', '5', 4.59],
  ['Petrol', '1', 0.7301],
  ['Diesel', '1', 0.8359],
  ['Honey', '1', 1.4198],
  ['Vegetable oil', '1', 0.927],
  ['Sunflower oil', '1', 0.9184],
  ['Custom', '5', 6.25],
] as const)('converts %s in both directions and updates comparisons', (food, raw, mass) => {
  const state = { ...initial, food, raw, custom: '1.25' };
  expect(calculate(state).main).toBe(mass + ' kg');
  expect(calculate({ ...state, reverse: true, raw: String(mass) }).value).toBeCloseTo(Number(raw), 12);
  const [table] = tables(state);
  expect(table.headers[1]).toBe(food + ' (kg)');
  expect(new Set(table.headers).size).toBe(table.headers.length);
  expect(table.headers.length).toBeLessThanOrEqual(5);
  expect(table.rows.map(row => row[0])).toEqual(['0.5', '1', '2', '5', '10']);
  for (const [litres, kg] of table.rows)
    expect(calculate({ ...state, raw: litres }).main).toBe(kg + ' kg');
});

it.each([['UK pint', 0.56826125], ['UK gallon', 4.54609]] as const)(
  'keeps full precision for %s through repeated swaps', (volume, factor) => {
    let state: typeof initial = {
      ...initial,
      volume,
      food: 'Milk',
      raw: '2.34567',
    };
    const mass = 2.34567 * factor * 1.03;
    const result = calculate(state);
    expect(result.value).toBeCloseTo(mass, 12);
    const units = result.secondary!.split(' · ').map(s => parseFloat(s.replaceAll(',', '')));
    expect(units[0]).toBeCloseTo(mass * 1000, 2);
    expect(units[1]).toBeCloseTo(mass / 0.45359237, 3);
    expect(units[2]).toBeCloseTo(mass / 0.028349523125, 2);
    expect(tables(state)[0].headers[0]).toBe(volume);
    for (let i = 0; i < 10; i++) {
      state = swapped(state);
      expect(calculate(state).secondary).toBe('');
      expect(calculate(state).value).toBeCloseTo(2.34567, 12);
      state = swapped(state);
      expect(calculate(state).value).toBeCloseTo(mass, 12);
    }
  },
);

it.each(['', 'abc', '-1', '1,5'])('rejects invalid volume "%s"', raw => {
  expect(() => calculate({ ...initial, raw })).toThrow();
});
it.each(['', '0', '-1', 'invalid'])('rejects invalid density "%s"', custom => {
  expect(() => calculate({ ...initial, food: 'Custom', custom })).toThrow();
});
it('formats small, zero and large masses', () => {
  expect(calculate({ ...initial, raw: '0' }).secondary).toBe('0 g · 0 lb · 0 oz');
  const tiny = calculate({ ...initial, raw: '0.0000001' });
  expect(tiny.main).toBe('0.0000001 kg');
  expect(tiny.secondary).toBe('0.0001 g · 0.0000002205 lb · 0.000003527 oz');
  expect(calculate({ ...initial, raw: '1,000,000' }).secondary)
    .toBe('1,000,000,000 g · 2,204,622.622 lb · 35,273,961.95 oz');
});
