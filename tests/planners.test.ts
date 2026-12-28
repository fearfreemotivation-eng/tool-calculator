import { it, expect } from 'vitest';
import { exact as x } from '../src/lib/exact';
import { chart } from '../src/lib/plannerCharts';
import { foods } from '../src/lib/foodPortions';
import { ids, path } from '../src/config';
import {
  read,
  signed,
  fmt,
  numberOf,
  money,
  mortgage,
  payment,
  portions,
  quantity,
  packs,
  solve,
  slopeValue,
  ratio,
  trip,
  economy,
  combined,
  fuelCost,
  lengths,
} from '../src/lib/plannerMath';
it('adds exactly the four approved routes', () => {
  expect(new Set(ids.map(path)).size).toBe(43);
  expect(ids.map(path)).toEqual(
    expect.arrayContaining([
      '/finance-property/buy-to-rent-mortgage-calculator/',
      '/kitchen-cooking/portion-size-calculator/',
      '/maths-geometry/rise-over-run-calculator/',
      '/motoring/mpg-uk-to-us/',
    ]),
  );
});
it('compares rent with collateral without rounding either', () => {
  const m = mortgage(x(250000), x(1200), x(75), x(125), x(5.5));
  expect(m.byRent.show(2)).toBe('209,454.55');
  expect(m.annual.full()).toBe('14,400');
  expect(m.byValue.full()).toBe('187,500');
  expect(m.loan.full()).toBe('187,500');
  expect(m.deposit.full()).toBe('62,500');
  expect(m.yieldPct.full()).toBe('5.76');
  expect(m.limit).toMatch(/property/);
  expect(mortgage(x(400000), x(1200), x(75), x(125), x(5.5)).limit).toMatch(
    /rent/,
  );
  expect(mortgage(x(320000), x(1250), x(75), x(125), x(5)).limit).toMatch(
    /Both/,
  );
  expect(money(payment(m.loan, x(5), 25, false))).toBe('£781.25');
  expect(money(payment(m.loan, x(5), 25, true))).toBe('£1,096.11');
  expect(money(payment(m.loan, x(0), 25, true))).toBe('£625.00');
  expect(money(payment(m.loan, x(0), 25, false))).toBe('£0.00');
  expect(money(x('1.005'))).toBe('£1.01');
  for (const n of [0, 1.5, 101])
    expect(() => payment(m.loan, x(4), n, true)).toThrow();
  for (const [ltv, icr, stress] of [
    [101, 125, 5],
    [0, 125, 5],
    [75, 0, 5],
    [75, 125, 0],
  ])
    expect(() =>
      mortgage(x(2000), x(100), x(ltv), x(icr), x(stress)),
    ).toThrow();
  expect(() => mortgage(x(100), x(10), x(75), x(125), x(5), x(101))).toThrow();
});
it('keeps serving quantities and pack counts exact', () => {
  expect(foods.map((f) => f.g)).toEqual([
    75, 150, 180, 75, 75, 75, 90, 65, 45, 80, 175, 80, 80, 80, 80, 80, 80, 160,
    125, 200,
  ]);
  const grid = chart('portion');
  expect(grid.rows.map((row) => row[1])).toEqual([
    '75 g',
    '150 g',
    '225 g',
    '300 g',
    '375 g',
    '450 g',
    '600 g',
    '750 g',
    '900 g',
    '1.125 kg',
    '1.5 kg',
  ]);
  const p = portions(x(75), x(4), x(2), x(1));
  expect(p.base.full()).toBe('600');
  expect(p.added.full()).toBe('150');
  expect(p.total.full()).toBe('750');
  const shop = packs(p.base, x(500), x(1.5));
  expect(shop.count).toBe(2n);
  expect(quantity(shop.bought, 'g')).toBe('1 kg');
  expect(shop.left.full()).toBe('400');
  expect(money(shop.cost!)).toBe('£3.00');
  expect(packs(x('.3'), x('.1')).count).toBe(3n);
  expect(quantity(x(1000), 'ml')).toBe('1 litre');
  expect(quantity(x(1250), 'ml')).toBe('1.25 litres');
  expect(() => packs(x(1), x(0))).toThrow();
  for (const raw of ['', '-1', '0', '1/2', '2.5', 'NaN', '1,2'])
    expect(() => read(raw, 'people', true, true)).toThrow();
});
it('handles all slope rows, angles, mixed units and inverse domains', () => {
  const rows = chart('rise', 8).rows;
  const pairs = [
    ...[100, 80, 60, 50, 40, 30, 20, 15, 12, 10, 8, 6, 5, 4, 3, 2].map((n) => [
      1,
      n,
    ]),
    [3, 4],
    [1, 1],
    [2, 1],
    [3, 1],
  ];
  expect(rows.length).toBe(pairs.length);
  pairs.forEach(([a, b], i) => {
    expect(rows[i][0]).toBe(a + ' : ' + b);
    expect(parseFloat(rows[i][1])).toBeCloseTo((100 * a) / b, 7);
    expect(parseFloat(rows[i][2])).toBeCloseTo(
      (Math.atan(a / b) * 180) / Math.PI,
      7,
    );
  });
  expect(solve('slope', 3, 4)).toMatchObject({ m: 0.75, length: 5 });
  expect(solve('slope', -3, 4).degrees).toBeCloseTo(-36.86989765, 7);
  expect(solve('slope', 100 * Number(lengths.mm), 1).m).toBe(0.1);
  expect(solve('slope', 0, 4).degrees).toBe(0);
  expect(solve('slope', -1, 0)).toMatchObject({ m: undefined, degrees: -90 });
  expect(solve('run', 3, 0, slopeValue('ratio', '3', '4')).run).toBe(4);
  expect(solve('rise', 0, 4, slopeValue('degrees', '45', '')).rise).toBeCloseTo(
    4,
    10,
  );
  expect(solve('rise', 0, 10, slopeValue('percent', '-10', '')).rise).toBe(-1);
  expect(ratio(signed('-6', 'rise'), x(8))).toBe('-3 : 4');
  expect(solve('slope', 1e-25, 1e-25).degrees).toBe(45);
  expect(solve('slope', 1e30, 1e30).degrees).toBe(45);
  expect(fmt(0.0000001)).toBe('0.0000001');
  expect(() => solve('slope', 0, 0)).toThrow();
  expect(() => solve('slope', 3, -4)).toThrow();
  expect(() => solve('run', 0, 0, 0)).toThrow(/unique/);
  expect(() => solve('run', 3, 0, 0)).toThrow(/flat/);
  expect(() => solve('rise', 0, 1, 'up')).toThrow();
  expect(() => slopeValue('degrees', '91', '')).toThrow();
});
it('uses exact gallon definitions, weighted totals, costs and all chart rows', () => {
  const t = trip(x(300), x(30));
  expect(t.uk.full()).toBe('45.4609');
  expect(t.us.full()).toBe('37.85411784');
  expect(t.mpl.full()).toBe('10');
  expect(t.kpl.full()).toBe('16.09344');
  expect(numberOf(t.per100!)).toBeCloseTo(6.213711922, 8);
  expect(trip(x('482.8032'), x(30), 'km').uk.full()).toBe('45.4609');
  expect(trip(x(40), x(1), 'miles', 'UK gallons').uk.full()).toBe('40');
  expect(trip(x(40), x(1), 'miles', 'US gallons').us.full()).toBe('40');
  expect(economy(x(40)).us.show(6)).toBe('33.306967');
  expect(economy(x(40), true).uk.show(6)).toBe('48.037997');
  expect(combined([trip(x(100), x(10)), trip(x(200), x(25))]).uk.show(2)).toBe(
    '38.97',
  );
  const c = fuelCost(t, x(145));
  expect(money(c.total)).toBe('£43.50');
  expect(c.perMile?.full()).toBe('14.5');
  expect(money(c.perMile!)).toBe('£14.50');
  expect(money(fuelCost(t, x(0)).total)).toBe('£0.00');
  expect(trip(x(0), x(1)).per100).toBeUndefined();
  expect(() => trip(x(1), x(0))).toThrow();
  for (const rev of [false, true]) {
    const rows = chart('ukMpg', 9, rev).rows,
      us = (231 * 2.54 ** 3) / 1000,
      uk = 4.54609;
    expect(rows.map((row) => +row[0])).toEqual([
      10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100,
    ]);
    for (const [value, converted, mpl, consumption] of rows) {
      const m = +value / (rev ? us : uk);
      expect(+converted).toBeCloseTo(m * (rev ? uk : us), 8);
      expect(+mpl).toBeCloseTo(m, 8);
      expect(+consumption).toBeCloseTo(100 / (m * 1.609344), 8);
    }
  }
});
