import { describe, expect, it } from 'vitest';
import {
  power,
  powerCalculation,
  powerChart,
  powerCost,
  readPower,
  voltagePresets,
} from '../src/lib/power';
import {
  buildCuttingPlan,
  estimate,
  linear,
  linearCalculation,
  linearChartSizes,
  scales,
} from '../src/lib/linear';
import { exact } from '../src/lib/exact';
import {
  knots,
  knotsCalculation,
  knotsChart,
  travelDistance,
} from '../src/lib/knots';
import {
  drivingRange,
  journeyCost,
  mpg,
  mpgChart,
  mpgComparison,
} from '../src/lib/mpg';

describe('Amps to Watts (Batch 6)', () => {
  it('matches independent DC, single-phase, and three-phase calculations', () => {
    expect(power.calculate({ mode: 'dc', volts: '12', factor: '', amount: '5', direction: 'forward' }, 0).main).toBe('60 W');
    expect(power.calculate({ mode: 'dc', volts: '24', factor: '', amount: '10', direction: 'forward' }, 0).main).toBe('240 W');
    expect(power.calculate({ mode: 'single', volts: '230', factor: '1', amount: '5', direction: 'forward' }, 0).main).toBe('1,150 W');
    expect(power.calculate({ mode: 'single', volts: '230', factor: '0.8', amount: '5', direction: 'forward' }, 0).main).toBe('920 W');
    expect(power.calculate({ mode: 'single', volts: '230', factor: '1', amount: '13', direction: 'forward' }, 0).main).toBe('2,990 W');
    expect(power.calculate({ mode: 'single', volts: '230', factor: '0.8', amount: '13', direction: 'forward' }, 0).main).toBe('2,392 W');
    const three = power.calculate({ mode: 'three', volts: '400', factor: '0.8', amount: '10', direction: 'forward' }, 0);
    expect(three.main).toBe('5,542.56 W');
    expect(three.detail).toContain('5.54 kW');
    expect(three.detail).toContain('6.93 kVA');
  });

  it('handles reverse calculations, unknown PF, PF=0, and invalid boundaries', () => {
    expect(power.calculate({ mode: 'dc', volts: '12', factor: '', amount: '60', direction: 'reverse' }, 0).main).toBe('5 A');
    expect(power.calculate({ mode: 'single', volts: '230', factor: '0.8', amount: '920', direction: 'reverse' }, 0).main).toBe('5 A');
    expect(power.calculate({ mode: 'three', volts: '400', factor: '0.8', amount: String(Math.sqrt(3) * 400 * 10 * 0.8), direction: 'reverse' }, 0).main).toBe('10 A');
    expect(power.calculate({ mode: 'single', volts: '230', factor: '', amount: '5', direction: 'forward' }, 0).main).toBe('1,150 VA');
    expect(power.calculate({ mode: 'single', volts: '230', factor: '0', amount: '5', direction: 'forward' }, 0).swap).toBeUndefined();
    for (const bad of [
      { mode: 'single', volts: '0', factor: '1', amount: '5', direction: 'forward' },
      { mode: 'single', volts: '-10', factor: '1', amount: '5', direction: 'forward' },
      { mode: 'single', volts: '230', factor: '1.1', amount: '5', direction: 'forward' },
      { mode: 'single', volts: '230', factor: '-0.5', amount: '5', direction: 'forward' },
      { mode: 'single', volts: '230', factor: '0', amount: '100', direction: 'reverse' },
      { mode: 'single', volts: '230', factor: '', amount: '100', direction: 'reverse' },
      { mode: 'single', volts: '230', factor: '1', amount: '-5', direction: 'forward' },
    ]) {
      expect(() => power.calculate(bad, 0)).toThrow();
    }
  });

  it('computes electricity running cost from full precision', () => {
    const cost = powerCost(1150, '2', '25');
    expect(cost.hourlyText).toBe('£0.29');
    expect(cost.dailyText).toBe('£0.58');
    expect(cost.month30Text).toBe('£17.25');
    expect(cost.annualText).toBe('£209.88');
    expect(cost.dailyKwhText).toBe('2.3 kWh');
    expect(powerCost(1150, '2', '0').dailyText).toBe('£0.00');
    expect(() => powerCost(1150, '25', '25')).toThrow();
    expect(() => powerCost(1150, '-1', '25')).toThrow();
    expect(() => powerCost(1150, '2', '-5')).toThrow();
  });

  it('updates chart dynamically across modes, voltage, PF, unknown PF, and reverse', () => {
    expect(voltagePresets.dc).toEqual([5, 12, 24, 48]);
    expect(voltagePresets.single).toEqual([110, 120, 230, 240]);
    expect(voltagePresets.three).toEqual([208, 380, 400, 415]);

    const dc = powerChart({ mode: 'dc', volts: '12', factor: '', amount: '5', direction: 'forward' });
    expect(dc.rows).toHaveLength(15);
    expect(dc.headers).toEqual(['Amps (A)', 'Power (W)', 'Power (kW)']);
    expect(dc.rows.find((r) => r[0] === '5')?.[1]).toBe('60');

    const va = powerChart({ mode: 'single', volts: '230', factor: '', amount: '5', direction: 'forward' });
    expect(va.title).toBe('Amps to VA reference chart');
    expect(va.rows.find((r) => r[0] === '5')?.[1]).toBe('1,150');

    const threeRev = powerChart({ mode: 'three', volts: '400', factor: '0.8', amount: '2990', direction: 'reverse' });
    expect(threeRev.rows).toHaveLength(15);
    expect(threeRev.title).toBe('Watts to amps conversion chart');

    const calc3 = powerCalculation(readPower({ mode: 'three', volts: '400', factor: '0.8', amount: '10', direction: 'forward' }));
    expect(calc3.formula).toContain('√3');
  });
});

describe('Linear Feet (Batch 6)', () => {
  it('matches exact lengths, whole-piece counts, room perimeter, and cost', () => {
    expect(linear.calculate({ amount: '10', inches: '0', quantity: '1', unit: 'ftin', mode: 'individual' }, 0).detail).toContain('3.048 m');
    expect(linear.calculate({ amount: '5', inches: '6', quantity: '3', unit: 'ftin', mode: 'individual' }, 0).main).toBe('16.5 ft');

    const three = estimate({ amount: '5', inches: '0', quantity: '3', unit: 'ftin', mode: 'individual', stock: '8ft', waste: '0', kerf: '0', joints: 'no', price: '10', basis: 'board' });
    expect(three.net.over(scales.ft).full()).toBe('15');
    expect(three.boards).toBe(3n);
    expect(three.purchased!.over(scales.ft).full()).toBe('24');
    expect(three.leftover!.over(scales.ft).full()).toBe('9');
    expect(three.cost!.full()).toBe('30');

    const room = estimate({ mode: 'room', roomUnit: 'm', roomLength: '4', roomWidth: '3', roomOpening: '0.8', roomOpeningQty: '1', waste: '10', stock: '2.4', joints: 'yes' });
    expect(room.perimeter!.full()).toBe('14');
    expect(room.net.full()).toBe('13.2');
    expect(room.order.full()).toBe('14.52');
    expect(room.minimum).toBe(7n);
  });

  it('conserves total board material in cutting plans with and without kerf', () => {
    const stock = exact('2.4');
    const planZero = buildCuttingPlan([{ length: exact('1.2'), count: 2n }], stock, '0')!;
    expect(planZero.totalBoards).toBe(1n);
    expect(planZero.totalKerfLoss.n).toBe(0n); // exact fit needs 0 kerf on single board? Wait: 2 pieces need 1 cut -> 0 kerf only when kerf=0.
    expect(planZero.totalUsed.plus(planZero.totalLeftover).full()).toBe('2.4');

    const planExactOne = buildCuttingPlan([{ length: stock, count: 3n }], stock, '3')!;
    expect(planExactOne.totalBoards).toBe(3n);
    expect(planExactOne.totalKerfLoss.n).toBe(0n); // no cut required when piece === board length!

    const planKerf = buildCuttingPlan(
      [{ length: exact('1.1'), count: 5n }, { length: exact('0.5'), count: 4n }],
      stock,
      '3',
    )!;
    for (const pat of planKerf.patterns) {
      const cutsSum = pat.cuts.reduce((s, c) => s.plus(c), exact(0));
      expect(cutsSum.plus(pat.kerfLoss).plus(pat.leftover).full(false)).toBe(stock.full(false));
      expect(pat.leftover.n >= 0n).toBe(true);
    }
    expect(buildCuttingPlan([{ length: exact('3'), count: 1n }], stock, '3')).toBeNull();
    const kerfEst = estimate({ amount: '5', inches: '0', quantity: '3', unit: 'ftin', mode: 'individual', stock: '8ft', waste: '0', kerf: '3', joints: 'no' });
    const calcSteps = linearCalculation(kerfEst, { joints: 'no' }).flatMap((s) => s.steps).join(' ');
    expect(calcSteps).toContain('Saw-cut allowance: 3 mm per cut');
  });

  it('has 15 exact reference chart rows', () => {
    expect(linearChartSizes).toEqual([1, 2, 3, 5, 6, 8, 10, 12, 15, 20, 25, 30, 50, 75, 100]);
    expect(linear.table.rows).toHaveLength(15);
    expect(linear.table.headers).toEqual(['Linear feet', 'Inches', 'Metres']);
    expect(linear.table.rows[6]).toEqual(['10', '120', '3.048']);
  });
});

describe('Knots to MPH (Batch 6)', () => {
  it('matches all independent forward, secondary, and reverse values', () => {
    const cases: [string, string][] = [
      ['1', '1.15 mph'],
      ['5', '5.75 mph'],
      ['10', '11.51 mph'],
      ['20', '23.02 mph'],
      ['30', '34.52 mph'],
      ['40', '46.03 mph'],
      ['50', '57.54 mph'],
      ['60', '69.05 mph'],
      ['100', '115.08 mph'],
    ];
    for (const [kn, expected] of cases) {
      expect(knots.calculate({ amount: kn, places: '2', direction: 'forward' }, 0).main).toBe(expected);
    }
    const fifty = knots.calculate({ amount: '50', places: '2', direction: 'forward' }, 0);
    expect(fifty.detail).toBe('92.6 km/h · 25.72 m/s');
    expect(knots.calculate({ amount: '60', places: '2', direction: 'reverse' }, 0).main).toBe('52.14 kn');
  });

  it('computes travel distance accurately and survives 20 swaps', () => {
    const base = { amount: '50', places: '2', direction: 'forward' };
    expect(travelDistance(base, 15).milesText).toBe('14.38 miles');
    expect(travelDistance(base, 30).milesText).toBe('28.77 miles');
    expect(travelDistance(base, 60)).toMatchObject({
      milesText: '57.54 miles',
      nmText: '50 nautical miles',
      kmText: '92.6 kilometres',
    });
    expect(travelDistance(base, 120).milesText).toBe('115.08 miles');

    expect(knotsCalculation(base).equation).toBe('50 × 1.150779 ≈ 57.54');

    let cur = base;
    for (let i = 0; i < 20; i++) {
      const res = knots.calculate(cur, 0);
      cur = { ...cur, ...res.swap };
    }
    expect(cur.direction).toBe('forward');
    expect(Number(cur.amount)).toBeCloseTo(50, 4);
  });

  it('verifies all 30 chart rows across forward and reverse', () => {
    const fwd = knotsChart(false);
    const rev = knotsChart(true);
    expect(fwd.rows).toHaveLength(15);
    expect(rev.rows).toHaveLength(15);
    fwd.rows.forEach(([kn, mphVal, kmhVal]) => {
      const n = Number(kn);
      expect(Number(mphVal)).toBeCloseTo((n * 1.852) / 1.609344, 2);
      expect(Number(kmhVal)).toBeCloseTo(n * 1.852, 2);
    });
    rev.rows.forEach(([m, knVal, kmhVal]) => {
      const n = Number(m);
      expect(Number(knVal)).toBeCloseTo((n * 1.609344) / 1.852, 2);
      expect(Number(kmhVal)).toBeCloseTo(n * 1.609344, 2);
    });
  });
});

describe('MPG to km/L (Batch 6)', () => {
  it('matches UK, US, reverse, consumption, and comparisons independently', () => {
    const ukExpected: [string, string][] = [
      ['20', '7.08 km/L'], ['30', '10.62 km/L'], ['40', '14.16 km/L'],
      ['50', '17.70 km/L'], ['60', '21.24 km/L'], ['70', '24.78 km/L'],
    ];
    for (const [val, exp] of ukExpected) {
      expect(mpg.calculate({ gallon: 'UK', amount: val, places: '2', direction: 'forward' }, 0).main).toBe(exp);
    }
    const usExpected: [string, string][] = [
      ['20', '8.50 km/L'], ['30', '12.75 km/L'], ['40', '17.01 km/L'],
      ['50', '21.26 km/L'], ['60', '25.51 km/L'],
    ];
    for (const [val, exp] of usExpected) {
      expect(mpg.calculate({ gallon: 'US', amount: val, places: '2', direction: 'forward' }, 0).main).toBe(exp);
    }
    expect(mpg.calculate({ gallon: 'UK', amount: '15', places: '2', direction: 'reverse' }, 0).main).toBe('42.37 UK MPG');
    expect(mpg.calculate({ gallon: 'UK', amount: '40', places: '2', direction: 'forward' }, 0).detail).toContain('7.06 L/100 km');

    const cmp = mpgComparison({ gallon: 'UK', amount: '40', direction: 'forward' });
    expect(cmp.sameNumA).toBe('40 UK MPG ≈ 14.16 km/L');
    expect(cmp.sameNumB).toBe('40 US MPG ≈ 17.01 km/L');
    expect(cmp.samePhys).toBe('40 UK MPG ≈ 33.31 US MPG');
  });

  it('computes journey cost, driving range, zero guards, 30 chart rows, and 20 swaps', () => {
    const forty = { gallon: 'UK', amount: '40', places: '2', direction: 'forward' };
    const j = journeyCost(forty, '100', 'miles', '145', false);
    expect(j).toMatchObject({
      litresText: '11.37 litres',
      costText: '£16.48',
      perMileText: '16.48p',
      perKmText: '10.24p',
      returnCostText: '£32.96',
    });
    expect(journeyCost(forty, '100', 'miles', '145', true).costText).toBe('£32.96');
    expect(journeyCost(forty, '100', 'miles', '0', false).costText).toBe('£0.00');
    expect(() => journeyCost({ ...forty, amount: '0' }, '100', 'miles', '145', false)).toThrow();

    const r = drivingRange(forty, '50');
    expect(r.kmText).toBe('708.01 kilometres');
    expect(r.milesText).toBe('439.94 miles');
    expect(drivingRange(forty, '0').kmText).toBe('0.00 kilometres');
    expect(() => drivingRange(forty, '-5')).toThrow();

    const fwd = mpgChart(false);
    const rev = mpgChart(true);
    expect(fwd.rows).toHaveLength(15);
    expect(rev.rows).toHaveLength(15);
    fwd.rows.forEach(([m, uk, us]) => {
      const n = Number(m);
      expect(Number(uk)).toBeCloseTo((n * 1.609344) / 4.54609, 2);
      expect(Number(us)).toBeCloseTo((n * 1.609344) / 3.785411784, 2);
    });
    rev.rows.forEach(([k, uk, us]) => {
      const n = Number(k);
      expect(Number(uk)).toBeCloseTo((n * 4.54609) / 1.609344, 2);
      expect(Number(us)).toBeCloseTo((n * 3.785411784) / 1.609344, 2);
    });

    let cur = forty;
    for (let i = 0; i < 20; i++) {
      const res = mpg.calculate(cur, 0);
      cur = { ...cur, ...res.swap };
    }
    expect(cur.direction).toBe('forward');
    expect(Number(cur.amount)).toBeCloseTo(40, 4);
  });
});
