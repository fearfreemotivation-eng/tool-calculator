import { expect, it } from 'vitest';
import { gramReading, gramTable, gramSize, groups } from '../src/lib/gramCups';
import { jugDensities } from '../src/lib/jug';

const volume = 236.5882365;
const us: Record<string, number> = {
  'Plain flour': 120,
  'Granulated sugar': 198,
  'Packed brown sugar': 213,
  'Unsifted icing sugar': 113,
  Butter: 226,
  'Caster sugar': 190,
  'Self-raising flour': 113,
  'Cocoa powder': 84,
  'Rolled oats': 89,
  'Table salt': 288,
};
const densities: Record<string, number> = {
  'Olive oil': 0.918,
  'Vegetable oil': 0.927,
  'Sunflower oil': 0.9184,
  Water: 1,
  Milk: 1.03,
  'Golden syrup': 1.4,
  'Double cream': 0.94,
  'Plain yoghurt': 1.06,
  'Uncooked white rice': 0.82,
  Honey: 1.4198,
};
const names = Object.keys({ ...us, ...densities });
it('preserves the separate recipe and wheat flour bases', () => {
  expect(groups.flatMap((g) => g.names).sort()).toEqual(names.slice().sort());
  expect(jugDensities['Wheat flour']).toBe(0.521);
  expect(us['Plain flour'] / volume).not.toBeCloseTo(0.521, 3);
});
it.each([...names, 'Custom'])(
  'checks every chart cell independently for %s',
  (ingredient) => {
    for (const basis of ingredient === 'Custom'
      ? ['custom']
      : ['us', 'metric']) {
      const v = { ingredient, basis, custom: '160.25', amount: '120' };
      const weight =
        basis === 'custom'
          ? 160.25
          : (us[ingredient] / volume || densities[ingredient]) *
            (basis === 'us' ? volume : 250);
      const size = gramSize(v);
      expect(+size.show(10)).toBeCloseTo(weight, 8);
      const forward = gramTable(false, size).rows,
        back = gramTable(true, size).rows;
      expect(forward).toHaveLength(13);
      expect(back).toHaveLength(13);
      const fractions: Record<string, number> = {
        '⅛': 1 / 8,
        '¼': 0.25,
        '⅓': 1 / 3,
        '⅜': 0.375,
        '½': 0.5,
        '⅝': 0.625,
        '⅔': 2 / 3,
        '¾': 0.75,
        '⅞': 0.875,
      };
      forward.forEach(([key, label], i) => {
        const grams = [
          30, 50, 60, 90, 100, 120, 125, 150, 180, 200, 240, 250, 300,
        ][i];
        expect(+key).toBe(grams);
        const n = fractions[label.slice(-1)]
          ? Number(label.slice(0, -1)) + fractions[label.slice(-1)]
          : +label;
        expect(n).toBeCloseTo(grams / weight, 4);
        expect(gramReading({ ...v, amount: key }).main.split(' ')[0]).toBe(
          label,
        );
      });
      back.forEach(([key, g], i) => {
        const n = [
          0.125,
          0.25,
          1 / 3,
          0.375,
          0.5,
          0.625,
          2 / 3,
          0.75,
          0.875,
          1,
          1.5,
          2,
          2.5,
        ][i];
        expect(Number(g.replaceAll(',', ''))).toBe(Math.round(n * weight * 10000) / 10000);
        expect(
          gramReading({ ...v, direction: 'reverse', amount: key }).main,
        ).toBe(g + ' g');
      });
    }
  },
);
it('uses exact fractions for recipe weights and accepts mixed inputs', () => {
  const v = { ingredient: 'Plain flour', basis: 'us', amount: '120' };
  for (const [amount, main] of Object.entries({
    30: '¼ cup',
    60: '½ cup',
    90: '¾ cup',
    120: '1 cup',
    180: '1½ cups',
    240: '2 cups',
    300: '2½ cups',
  })) {
    const a = gramReading({ ...v, amount });
    expect(a.main).toBe(main);
    expect(a.detail).not.toMatch(/difference/);
  }
  for (const [amount, g] of Object.entries({
    '1/3': 40,
    '½': 60,
    '1½': 180,
    '1 1/2': 180,
    '2¾': 330,
  }))
    expect(gramReading({ ...v, amount, direction: 'reverse' }).main).toBe(
      g + ' g',
    );
  expect(gramReading({ ...v, ingredient: 'Butter', amount: '226' }).main).toBe(
    '1 cup',
  );
});
