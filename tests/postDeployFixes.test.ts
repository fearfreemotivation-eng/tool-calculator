import { describe, expect, it } from 'vitest';
import { knots, knotsReading } from '../src/lib/knots';
import { drivingRange, journeyCost, mpg, mpgReading } from '../src/lib/mpg';
import { readFreezing, formatFreezingDuration, freezing } from '../src/lib/freezing';
import { timing } from '../src/lib/exam';
import { initial } from '../src/lib/toolForm';

describe('Post-deployment Correction 1 — Knots to MPH swap precision', () => {
  it('formats swapped inputs to selected precision while retaining full internal accuracy', () => {
    const fwd = knots.calculate({ amount: '50', places: '2', direction: 'forward' }, 0);
    expect(fwd.main).toBe('57.54 mph');
    expect(fwd.swap?.amount).toBe('57.54');

    const rev2 = knotsReading({ amount: '57.54', places: '2', direction: 'reverse' }, '50');
    expect(rev2.generated).toBe('57.54');
    expect(rev2.main).toBe('50 kn');

    // Changing decimal precision after Swap updates display without losing exact 50 kn
    for (const [p, expectedGen] of [
      ['0', '58'],
      ['1', '57.5'],
      ['2', '57.54'],
      ['3', '57.539'],
      ['4', '57.539'],
      ['6', '57.538972'],
    ]) {
      const r = knotsReading({ amount: '57.54', places: p, direction: 'reverse' }, '50');
      expect(r.generated).toBe(expectedGen);
      expect(r.main).toBe('50 kn');
    }

    // Reverse → Forward: 60 mph → 52.14 kn → Swap → 52.14 → 60 mph
    const m1 = knots.calculate({ amount: '60', places: '2', direction: 'reverse' }, 0);
    expect(m1.main).toBe('52.14 kn');
    expect(m1.swap?.amount).toBe('52.14');
    const back = knotsReading({ amount: '52.14', places: '2', direction: 'forward' }, '60');
    expect(back.generated).toBe('52.14');
    expect(back.main).toBe('60 mph');

    // Tiny positive values never display misleading zero
    const tiny = knotsReading({ amount: '0.0001', places: '2', direction: 'reverse' }, '0.0001');
    expect(tiny.generated).not.toBe('0');
    expect(tiny.main).not.toBe('0 kn');

    // 20 consecutive swaps with zero drift (mirroring liveClient previous restoration)
    let state = { amount: '50', places: '2', direction: 'forward' };
    let prev: typeof state | undefined;
    for (let i = 0; i < 20; i++) {
      const old = state;
      const r = knotsReading(state, prev?.amount);
      if (i % 2 === 0) {
        expect(r.main).toBe('57.54 mph');
        state = { ...state, ...r.swap };
        prev = old;
      } else {
        expect(r.main).toBe('50 kn');
        state = prev!;
        prev = undefined;
      }
    }
  });
});

describe('Post-deployment Correction 2 — MPG to km/L swap precision', () => {
  it('formats swapped inputs cleanly across all precisions and gallon standards', () => {
    const uk = mpg.calculate({ amount: '40', gallon: 'UK', places: '2', direction: 'forward' }, 0);
    expect(uk.main).toBe('14.16 km/L');
    expect(uk.swap?.amount).toBe('14.16');

    const rev2 = mpgReading({ amount: '14.16', gallon: 'UK', places: '2', direction: 'reverse' }, '40');
    expect(rev2.generated).toBe('14.16');
    expect(rev2.main).toBe('40.00 UK MPG');
    expect(rev2.detail).toContain('14.16 km/L is about 40.00 UK MPG.');
    expect(rev2.detail).not.toContain('6437376/454609');

    const rev4 = mpgReading({ amount: '14.16', gallon: 'UK', places: '4', direction: 'reverse' }, '40');
    expect(rev4.generated).toBe('14.1602');
    expect(rev4.main).toBe('40.0000 UK MPG');

    expect(mpg.calculate({ amount: '40', gallon: 'US', places: '2', direction: 'forward' }, 0)).toMatchObject({
      main: '17.01 km/L',
      swap: { amount: '17.01', direction: 'reverse' },
    });
    expect(mpg.calculate({ amount: '15', gallon: 'UK', places: '2', direction: 'reverse' }, 0).main).toBe('42.37 UK MPG');

    // Existing journey cost & driving range accuracy unchanged
    expect(journeyCost({ amount: '40', gallon: 'UK', direction: 'forward' }, '100', 'miles', '145', false)).toMatchObject({
      litresText: '11.37 litres',
      costText: '£16.48',
    });
    expect(drivingRange({ amount: '40', gallon: 'UK', direction: 'forward' }, '50').kmText).toBe('708.01 kilometres');
  });
});

describe('Post-deployment Corrections 3 & 4 — Freezing defaults & Exam timing', () => {
  it('preserves freezing default calculation and exam timing edge cases', () => {
    const f = readFreezing(initial(freezing));
    expect(formatFreezingDuration(f.total)).toBe('1 hr 12 min');

    expect(timing('', '45', '10').extraNatural).toBe('4 min 30 sec');
    expect(timing('0', '90', '25').extraNatural).toBe('22 min 30 sec');
    expect(timing('0', '90', '50').extraNatural).toBe('45 min');
    expect(timing('2', '0', '50', '23:30').finishCompact).toBe('02:30 next day');
    expect(() => timing('', '', '25')).toThrow();
  });
});
