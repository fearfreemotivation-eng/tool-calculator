import { it, expect } from 'vitest';
import { amount, chart, convert, reading, masses } from '../src/lib/unitMath';
import { exact } from '../src/lib/exact';
import {
  metres,
  areaChart,
  surface,
  estimate,
  totalArea,
  ft2,
} from '../src/lib/space';
import { batch9Tools } from '../src/batch9Tools';
import { ids, path } from '../src/config';
const weight = [1000, 2240 * 0.45359237, 2000 * 0.45359237];
const tons = [
  0.1, 0.25, 0.5, 1, 2, 2.5, 3, 5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150,
  200, 500, 1000,
];
const lengths = [
  0.1, 0.5, 1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 150,
  200, 400, 500, 1000,
];
const num = (s: string) => Number(s.replaceAll(',', ''));
it('extends the 35 calculator baseline by four unique routes', () => {
  expect(new Set(ids.filter(id=>!['rental','portion','rise','ukMpg'].includes(id)).map(path)).size).toBe(39);
  expect(Object.keys(batch9Tools).length).toBe(4);
  expect(ids.map(path)).toEqual(
    expect.arrayContaining(
      [
        'hours-to-days',
        'weeks-between-dates',
        'days-to-weeks',
        'graduation-date-calculator',
      ].map((s) => '/date-time/' + s + '/'),
    ),
  );
});
it('uses exact ton definitions consistently', () => {
  expect(masses.map((v) => v.full(false))).toEqual([
    '1000',
    '1016.0469088',
    '907.18474',
  ]);
  for (const [i, f] of weight.entries()) {
    for (const n of [0.5, 1, 2.5, 10, 100]) {
      const kg = convert('tons', exact(n), false, i);
      expect(+kg.show(10, false)).toBeCloseTo(n * f, 8);
      expect(convert('tons', kg, true, i).minus(n).n).toBe(0n);
      const fromKg = convert('tons', exact(n * 1000), true, i);
      expect(convert('tonnes', exact(n), false, i).minus(fromKg).n).toBe(0n);
      expect(convert('tonnes', fromKg, true, i).minus(n).n).toBe(0n);
    }
  }
  expect(convert('tonnes', exact(1), true, 1).full()).toBe('1.0160469088');
  expect(convert('tonnes', exact(1), true, 2).full()).toBe('0.90718474');
  expect(reading('tonnes', exact(1), false, 1, 4)).toMatchObject({
    main: '0.9842',
    second: '1.1023',
    detail: '1,000 kg · 2,204.62 lb',
  });
  expect(convert('tons', exact(100), false, 1).full()).toBe('101,604.69088');
  expect(convert('tons', exact(100), false, 2).full()).toBe('90,718.474');
});
it('checks conversion charts against independent definitions and both directions', () => {
  for (const id of ['tons', 'tonnes', 'yards'] as const)
    for (const reverse of [false, true])
      for (const i of [1, 2]) {
        const values =
          id === 'yards'
            ? [...lengths, ...(reverse ? [1760] : [])]
            : tons.map((n) => (reverse && id === 'tons' ? n * 1000 : n));
        for (const p of [2, 4, 8]) {
          const grid = chart(id, reverse, i, p);
          expect(grid.rows).toHaveLength(values.length);
          values.forEach((n, j) => {
            const expected =
              id === 'yards'
                ? reverse
                  ? [n * 0.9144, n * 3]
                  : [n / 0.9144, n / 0.3048]
                : id === 'tons'
                  ? weight.map((k) => (reverse ? n / k : n * k))
                  : reverse
                    ? [(n * weight[i]) / 1000]
                    : [(n * 1000) / weight[1], (n * 1000) / weight[2]];
            const row = grid.rows[j].map(num);
            expect(row[0]).toBe(n);
            expect(row.length).toBe(expected.length + 1);
            expected.forEach((v, k) =>
              expect(Math.abs(row[k + 1] - v)).toBeLessThanOrEqual(
                0.5 * 10 ** -p + 1e-9,
              ),
            );
          });
        }
      }
});
it('retains exact decimals, fractions, tiny and large values', () => {
  for (const raw of ['½', '1/2', '0.5'])
    expect(amount(raw).minus('.5').n).toBe(0n);
  expect(amount('2 1/2').minus('2.5').n).toBe(0n);
  for (const raw of ['-1', '3/0', 'abc', '1e5', ''])
    expect(() => amount(raw)).toThrow();
  for (const id of ['yards', 'tons', 'tonnes'] as const)
    for (const raw of [
      '0',
      '1/3',
      '1.25',
      '0.00000000001',
      '123456789123456789123456789',
    ]) {
      let n = amount(raw);
      for (let j = 0; j < 20; j++) {
        n = convert(id, n, !!(j % 2), 1);
        if (raw !== '0') expect(n.show(j % 7)).not.toBe('0');
      }
      expect(n.minus(amount(raw)).n).toBe(0n);
    }
  for (const n of [1, 10, 50, 80, 100])
    expect(+convert('yards', exact(n), false, 0).show(10, false)).toBeCloseTo(
      (n * 10000) / 9144,
      9,
    );
  for (const n of [1, 100, 1760])
    expect(convert('yards', exact(n), true, 0).full(false)).toBe(
      String((n * 9144) / 10000),
    );
});
it('calculates each surface, unit, total and cost without intermediate rounding', () => {
  const rect = (a: string, b: string, u = 'm', v = u) =>
    surface(0, metres(a, u), metres(b, v));
  expect(rect('5', '4').full()).toBe('20');
  expect(rect('500', '400', 'cm').full()).toBe('20');
  expect(rect('500', '4000', 'cm', 'mm').full()).toBe('20');
  expect(rect('10', '10', 'ft').full()).toBe('9.290304');
  expect(metres('1', 'compound', '6').full()).toBe('0.4572');
  expect(exact(1).over(ft2).show(10)).toBe('10.7639104167');
  expect(rect('100', '100', 'cm').full()).toBe('1');
  expect(rect('100', '100').full()).toBe('10,000');
  expect(surface(2, exact(2), exact(0), true).show(10)).toBe('12.5663706144');
  expect(surface(3, exact(6), exact(4)).full()).toBe('12');
  const items = [
    { minus: false, area: rect('5', '4') },
    { minus: false, area: rect('4', '3') },
    { minus: true, area: rect('2', '1') },
  ];
  expect(totalArea(items).full()).toBe('30');
  expect(() => totalArea(items.slice(2))).toThrow();
  const bill = estimate(exact(20), '10', '15');
  expect(bill.purchase.full()).toBe('22');
  expect(bill.cost).toBe('£330.00');
  expect(estimate(exact(1), '', '1.005').cost).toBe('£1.01');
  expect(estimate(exact(1), '', '').cost).toBe('');
  expect(estimate(exact(1), '', '0').cost).toBe('£0.00');
  expect(() => estimate(exact(1), '-1', '0')).toThrow();
  expect(() => estimate(exact(1), '0', '-1')).toThrow();
});
it('verifies all shape chart rows', () => {
  for (const shape of [0, 1, 2, 3])
    for (const radius of shape === 2 ? [true, false] : [false]) {
      const g = areaChart(shape, radius);
      expect(g.rows.length).toBe(14);
      g.rows.forEach(([key, m, ft]) => {
        const [a, b] = key.replace(' m', '').split(' × ').map(Number);
        const area = [
          a * b,
          a * a,
          Math.PI * (radius ? a : a / 2) ** 2,
          (a * b) / 2,
        ][shape];
        expect(num(m)).toBeCloseTo(area, 4);
        expect(num(ft)).toBeCloseTo(area / 0.09290304, 2);
      });
    }
});
