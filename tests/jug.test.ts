import { expect, it } from 'vitest';
import { calculate, defaults, density, tables } from '../src/lib/calculator';
import { foodGroups, jugDensities } from '../src/lib/jug';
import { ingredients } from '../src/lib/gramCups';

const cup = 231 * 2.54 ** 3 / 16;
const expected: Record<string, number> = {
  Water: 1, Milk: 1.03, 'Wheat flour': 0.521, 'Olive oil': 0.918,
  'Granulated sugar': ingredients['Granulated sugar'] / cup,
  Butter: ingredients.Butter / cup,
  'Vegetable oil': 0.927, 'Sunflower oil': 0.9184, Honey: 1.4198,
  'Caster sugar': 190 / cup, 'Icing sugar': ingredients['Unsifted icing sugar'] / cup,
  'Soft brown sugar': ingredients['Packed brown sugar'] / cup,
  'Golden syrup': 1.4, 'Self-raising flour': 113 / cup, 'Cocoa powder': 84 / cup,
  'Double cream': 0.94, 'Plain yoghurt': 1.06, 'Rolled oats': 89 / cup,
  'Uncooked white rice': 0.82, 'Table salt': 288 / cup,
};
const values = [5, 10, 15, 25, 50, 75, 100, 125, 150, 200, 250, 500, 1000];
const initial = defaults('jug');

it('offers each verified ingredient once', () => {
  expect(Object.values(foodGroups).flat().sort()).toEqual(Object.keys(expected).sort());
  expect(Object.keys(jugDensities).sort()).toEqual(Object.keys(expected).sort());
});

it.each(Object.entries({ ...expected, Custom: 1.2345 }))('checks both charts for %s', (food, d) => {
  for (const reverse of [false, true]) {
    const state = { ...initial, food, custom: '1.2345', reverse };
    expect(density(state)).toBeCloseTo(d, 14);
    const [chart] = tables(state);
    const foods = [food, ...['Water', 'Milk', 'Olive oil', 'Wheat flour'].filter(f => f !== food)].slice(0, 4);
    expect(chart.headers).toEqual([
      reverse ? 'Millilitres (ml)' : 'Grams (g)',
      ...foods.map(f => (f === 'Custom' ? 'Custom density' : f) + (reverse ? ' (g)' : ' (ml)')),
    ]);
    expect(chart.rows.map(row => Number(row[0]))).toEqual(values);
    values.forEach((n, i) => {
      const out = calculate({ ...state, raw: String(n) });
      expect(out.value).toBeCloseTo(reverse ? n * d : n / d, 10);
      expect(out.main).toBe(chart.rows[i][1] + (reverse ? ' g' : ' ml'));
      foods.forEach((f, j) => {
        const factor = f === 'Custom' ? d : expected[f];
        const actual = Number(chart.rows[i][j + 1].replaceAll(',', ''));
        expect(Math.abs(actual - (reverse ? n * factor : n / factor))).toBeLessThanOrEqual(0.005000001);
      });
    });
  }
});

it.each([
  ['Water', '100', false, '100 ml', ''],
  ['Milk', '250', false, '242.72 ml', 'About 243 ml in a measuring jug'],
  ['Olive oil', '50', false, '54.47 ml', 'About 54 ml in a measuring jug'],
  ['Wheat flour', '100', false, '191.94 ml', 'About 192 ml in a measuring jug'],
  ['Wheat flour', '200', true, '104.2 g', ''],
  ['Milk', '150', true, '154.5 g', ''],
  ['Rolled oats', '40', false, '106.33 ml', 'About 106 ml in a measuring jug'],
  ['Rolled oats', '50', false, '132.91 ml', 'About 133 ml in a measuring jug'],
  ['Rolled oats', '100', false, '265.83 ml', 'About 266 ml in a measuring jug'],
  ['Rolled oats', '200', false, '531.66 ml', 'About 532 ml in a measuring jug'],
  ['Rolled oats', '236.5882365', true, '89 g', ''],
  ['Water', '0.00000012345', false, '0.0000001235 ml', ''],
  ['Water', '123456789.125', false, '123,456,789.13 ml', ''],
  ['Milk', '5', false, '4.85 ml', ''],
] as const)('formats %s %s', (food, raw, reverse, main, secondary) => {
  expect(calculate({ ...initial, food, raw, reverse })).toMatchObject({ main, secondary });
});

it.each(['', 'abc', '-1', '0'])('rejects invalid custom density %s', custom => {
  const state = { ...initial, food: 'Custom', custom };
  expect(() => calculate(state)).toThrow();
  expect(() => tables(state)).toThrow();
});
