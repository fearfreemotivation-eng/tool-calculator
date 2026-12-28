import { it, expect } from 'vitest';
import { cupTable, mlReading } from '../src/lib/cupMeasures';
import { exact } from '../src/lib/exact';
const read = (amount: string, basis = 'metric', direction = 'forward') =>
  mlReading({ amount, basis, direction, custom: '200', places: '6' });
it('checks independent cup constants, fractions and spoon combinations', () => {
  for (const [ml, phrase] of Object.entries({
    5: '1 teaspoon',
    15: '1 tablespoon',
    30: '2 tablespoons',
    50: '3 tablespoons + 1 teaspoon',
    80: '5 tablespoons + 1 teaspoon',
    100: '6 tablespoons + 2 teaspoons',
  }))
    expect(read(ml).spoonText).toBe(phrase);
  expect(read('82').spoonText).toContain('Add 2 ml');
  expect(read('83').spoonText).toContain('Remove 2 ml');
  expect(read('1000005').spoonText).toBe('4,000 full cups + 1 teaspoon');
  expect(read('0.00000001').main).not.toBe('0 cups');
  expect(read('5').detail).toBe('');
  expect(read('80', 'custom').main).toBe('0.4 cups');
  expect(read('236.5882365', 'us').main).toBe('1 cup');
  for (const [str, n] of Object.entries({
    '1/3': 83.333333,
    '⅓': 83.333333,
    '½': 125,
    '1½': 375,
    '1 1/2': 375,
    '2.5': 625,
  }))
    expect(read(str, 'metric', 'reverse').main).toBe(n + ' ml');
  expect(read('⅓', 'label', 'reverse').main).toBe('80 ml');
  expect(read('2', 'us', 'reverse').main).toBe('473.176473 ml');
  for (const bad of ['1/0', '-1', '⅓a', '1 2/0'])
    expect(() => read(bad, 'metric', 'reverse')).toThrow();
});
it('checks every reverse row at all three sizes and custom', () => {
  const rows = cupTable(true, exact(200)).rows;
  expect(rows).toHaveLength(13);
  [
    1 / 8,
    1 / 4,
    1 / 3,
    3 / 8,
    1 / 2,
    5 / 8,
    2 / 3,
    3 / 4,
    7 / 8,
    1,
    1.5,
    2,
    3,
  ].forEach((n, i) => {
    [250, 240, 236.5882365, 200].forEach((size, j) =>
      expect(+rows[i][j + 1]).toBeCloseTo(n * size, 4),
    );
  });
  for (const row of cupTable(false, exact(200)).rows)
    expect(+row[4]).toBe(+row[0] / 200);
});
