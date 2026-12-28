import { describe, expect, it } from 'vitest';
import {
  firstYear,
  hebrewLabel,
  hebrewScriptDate,
  lastYear,
  months,
  toGematria,
  toGregorian,
  toHebrew,
  yearInfo,
  yearRange,
} from '../src/lib/hebrewDates';
import { hebrew } from '../src/lib/hebrew';
import {
  calibrate,
  formatFreezingDuration,
  freeze,
  freezing,
  freezingChart,
  readyTime,
  readFreezing,
} from '../src/lib/freezing';
import {
  clockTime,
  exam,
  examCalculationSteps,
  examChartRows,
  examComparisonRows,
  longDuration,
  naturalDuration,
  timing,
} from '../src/lib/exam';
import {
  fmtSmall,
  patio,
  patioCalculationSteps,
  patioChart,
  patioMarkers,
  patioRatios,
  pitch,
  slope,
} from '../src/lib/patio';
import { initial, type Values } from '../src/lib/toolForm';
import { exact } from '../src/lib/exact';

describe('Batch 7 — Hebrew Calendar Converter', () => {
  it('matches verified 5786/5787/5788 transition dates and sunset rollovers', () => {
    expect(hebrewLabel(toHebrew('11/09/2026', false))).toBe('29 Elul 5786');
    expect(hebrewLabel(toHebrew('11/09/2026', true))).toBe('1 Tishri 5787');
    expect(hebrewLabel(toHebrew('12/09/2026', false))).toBe('1 Tishri 5787');
    expect(hebrewLabel(toHebrew('08/02/2027', false))).toBe('1 Adar I 5787');
    expect(hebrewLabel(toHebrew('10/03/2027', false))).toBe('1 Adar II 5787');
    expect(hebrewLabel(toHebrew('02/10/2027', false))).toBe('1 Tishri 5788');
  });

  it('verifies Hebrew year 5787 leap-year totals and 5786 ordinary year', () => {
    const y5787 = yearInfo('5787');
    expect(y5787.isLeap).toBe(true);
    expect(y5787.monthCount).toBe(13);
    expect(y5787.totalDays).toBe(385);
    expect(y5787.first).toBe('12/09/2026');
    expect(y5787.last).toBe('01/10/2027');
    expect(y5787.firstLong).toBe('12 September 2026');
    expect(y5787.lastLong).toBe('1 October 2027');
    expect(y5787.monthRows).toHaveLength(13);
    expect(y5787.monthRows[5].name).toBe('Adar I');
    expect(y5787.monthRows[6].name).toBe('Adar II');

    const y5786 = yearInfo('5786');
    expect(y5786.isLeap).toBe(false);
    expect(y5786.monthCount).toBe(12);
    expect(months('5786').has('Adar')).toBe(true);
    expect(months('5786').has('Adar I')).toBe(false);
    expect(months('5786').has('Adar II')).toBe(false);
  });

  it('formats Hebrew script using gematria conventions including 15 and 16', () => {
    expect(hebrewScriptDate('1', 'Tishri', '5787')).toBe('א׳ בתשרי תשפ״ז');
    expect(toGematria(15)).toBe('ט״ו');
    expect(toGematria(16)).toBe('ט״ז');
    expect(toGematria(19)).toBe('י״ט');
    expect(toGematria(1)).toBe('א׳');
    expect(hebrewScriptDate('19', 'Adar II', '5787')).toBe('י״ט באדר ב׳ תשפ״ז');
  });

  it('validates boundaries, leap days and repeated direction swaps', () => {
    expect(firstYear).toBe(5700);
    expect(lastYear).toBe(5900);
    expect(yearRange('5700').first).toBe('14/09/1939');
    expect(yearRange('5900').last).toBe('11/09/2140');
    expect(() => toHebrew('11/09/2140', true)).toThrow();
    expect(() => toGregorian('30', 'Adar II', '5787')).toThrow();
    expect(() => toGregorian('1', 'Adar', '5787')).toThrow();
    expect(() => toGregorian('1', 'Adar II', '5786')).toThrow();
    expect(toHebrew('29/02/2024', false).year).toBe('5784');
    expect(() => toHebrew('29/02/2026', false)).toThrow();

    let state = { ...initial(hebrew), mode: 'civil', amount: '10/03/2027', sunset: 'before' };
    for (let i = 0; i < 6; i++) {
      const r = hebrew.calculate(state, 0);
      state = { ...state, ...r.swap! };
    }
    expect(state.mode).toBe('civil');
    expect(state.amount).toBe('10/03/2027');
  });
});

describe('Batch 7 — Water Freezing Time Calculator', () => {
  it('matches default heat-transfer physics and natural duration formatting', () => {
    const def = readFreezing(initial(freezing));
    const expectedSec = (0.02 * 4180 * Math.log(38 / 18)) / 0.1 + (0.02 * 334000) / (0.1 * 18);
    expect(def.total).toBeCloseTo(expectedSec, 6);
    expect(formatFreezingDuration(def.cooling)).toBe('10 min');
    expect(formatFreezingDuration(def.freezing)).toBe('1 hr 2 min');
    expect(formatFreezingDuration(def.total)).toBe('1 hr 12 min');
    expect(formatFreezingDuration(45)).toBe('45 sec');
    expect(formatFreezingDuration(60)).toBe('1 min');
    expect(formatFreezingDuration(3600)).toBe('1 hr');
    expect(formatFreezingDuration(86400 + 3600 + 60)).toBe('1 day 1 hr 1 min');
  });

  it('handles chilled water, 0°C, °C/°F equivalence, cube scaling and calibration', () => {
    const chilled = readFreezing({ ...initial(freezing), start: '5' });
    expect(formatFreezingDuration(chilled.total)).toBe('1 hr 5 min');
    expect(freeze(20, 0, -18, 0.1).cooling).toBe(0);
    expect(freeze(20, 20, -18, 0.2).total).toBeCloseTo(freeze(20, 20, -18, 0.1).total / 2, 6);
    expect(freeze(20, 20, -24, 0.1).total).toBeLessThan(freeze(20, 20, -18, 0.1).total);
    expect(readFreezing({ ...initial(freezing), start: '68', startUnit: 'F' }).total)
      .toBeCloseTo(freeze(20, 20, -18, 0.1).total, 6);

    const multi = readFreezing({ ...initial(freezing), count: '12' });
    expect(multi.total).toBeCloseTo(freeze(20, 20, -18, 0.1).total, 6);
    expect(multi.ml * multi.count).toBe(240);

    const k = calibrate(20, 20, -18, 90);
    expect(freeze(20, 20, -18, k).total).toBeCloseTo(5400, 5);
  });

  it('computes ready time with midnight and multi-day rollovers', () => {
    const ref = new Date(2027, 5, 1, 12, 0, 0);
    expect(readyTime('15:30', 72 * 60, ref)).toMatchObject({
      startText: '3:30 pm',
      readyText: '4:42 pm',
      dayDiff: 0,
    });
    expect(readyTime('23:30', 72 * 60, ref)).toMatchObject({
      readyText: '12:42 am (Tomorrow)',
      dayDiff: 1,
    });
    expect(readyTime('10:00', 30 * 3600, ref).dayDiff).toBe(1);
    expect(readyTime('10:00', 50 * 3600, ref).readyText).toContain('Thu 3 Jun');
    expect(() => readyTime('25:00', 3600, ref)).toThrow();
  });

  it('generates all 7 chart rows and rejects invalid boundaries', () => {
    expect(freezingChart(20, -18, 0.1)).toEqual([
      ['10 ml', '36 min'],
      ['15 ml', '54 min'],
      ['20 ml', '1 hr 12 min'],
      ['30 ml', '1 hr 48 min'],
      ['50 ml', '3 hr 1 min'],
      ['100 ml', '6 hr 1 min'],
      ['200 ml', '12 hr 3 min'],
    ]);
    for (const bad of [
      { amount: '0' },
      { amount: '' },
      { count: '0' },
      { start: '-0.1' },
      { freezer: '0' },
      { freezer: '-273.15' },
      { k: '0' },
      { mode: 'timing', observed: '' },
    ] as Values[]) {
      expect(() => readFreezing({ ...initial(freezing), ...bad })).toThrow();
    }
  });
});

describe('Batch 7 — Exam Extra Time Calculator', () => {
  it('matches all approved extra-time durations and finish times', () => {
    expect(timing('0', '45', '10').totalNatural).toBe('49 min 30 sec');
    expect(timing('1', '0', '25').totalNatural).toBe('1 hr 15 min');
    expect(timing('1', '30', '25').totalNatural).toBe('1 hr 52 min 30 sec');
    expect(timing('1', '30', '50').totalNatural).toBe('2 hrs 15 min');
    expect(timing('2', '0', '25').totalNatural).toBe('2 hrs 30 min');
    expect(timing('2', '0', '50', '23:30').finishCompact).toBe('02:30 next day');
    expect(timing('1', '30', '25', '09:00').finishCompact).toBe('10:52:30');
    expect(timing('0', '1', '12.5').extraNatural).toBe('7.5 sec');
    expect(longDuration(exact(5400))).toBe('1 hour and 30 minutes');
    expect(naturalDuration(exact(0))).toBe('0 min');
    expect(clockTime(exact(9 * 3600))).toBe('09:00');
  });

  it('allows blank hours or blank minutes, rejects both blank, and handles 0%', () => {
    expect(timing('', '45', '20').totalNatural).toBe('54 min');
    expect(timing('2', '', '25').totalNatural).toBe('2 hrs 30 min');
    expect(timing('0', '90', '25').totalNatural).toBe('1 hr 52 min 30 sec');
    expect(timing('1', '0', '0').extraNatural).toBe('0 min');
    expect(() => timing('', '', '25')).toThrow();
    expect(() => timing(' ', ' ', '25')).toThrow();
    expect(() => timing('0', '0', '25')).toThrow();
  });

  it('generates 16 chart rows, deduplicated comparison rows and rate-specific wording', () => {
    const chart = examChartRows('25');
    expect(chart).toHaveLength(16);
    expect(chart[0]).toEqual(['15 min', '3 min 45 sec', '18 min 45 sec']);
    expect(chart[5]).toEqual(['1 hr 30 min', '22 min 30 sec', '1 hr 52 min 30 sec']);
    expect(chart[15]).toEqual(['4 hrs', '1 hr', '5 hrs']);

    const cmpStd = examComparisonRows('1', '30', '25', '09:00');
    expect(cmpStd).toHaveLength(6);
    expect(cmpStd.filter((r) => r.isSelected)).toHaveLength(1);
    expect(cmpStd.find((r) => r.isSelected)?.label).toBe('25%');

    const cmpCustom = examComparisonRows('1', '30', '15', '09:00');
    expect(cmpCustom).toHaveLength(7);
    expect(cmpCustom.find((r) => r.isSelected)?.label).toBe('15%');
    expect(cmpCustom[2].label).toBe('15%');

    expect(examCalculationSteps('1', '30', '25', '09:00').step2Note).toContain('quarter');
    expect(examCalculationSteps('1', '30', '20', '09:00').step2Note).not.toContain('quarter');
    expect(exam.calculate({ amount: '1', minutes: '30', rate: '25', start: '09:00' }, 0).main).toBe('22 min 30 sec');
  });
});

describe('Batch 7 — Patio Slope Calculator', () => {
  it('verifies metric, imperial, reverse, negative and flat calculations', () => {
    const base = initial(patio);
    expect(slope({ ...base, run: '3', amount: '60' }).drop).toBeCloseTo(50, 6);
    expect(slope({ ...base, run: '3', amount: '80' }).drop).toBeCloseTo(37.5, 6);
    expect(slope({ ...base, run: '4.8', amount: '80', high: '1200' })).toMatchObject({
      drop: 60,
      low: 1140,
    });
    expect(slope({ ...base, run: '6', amount: '60' }).drop).toBeCloseTo(100, 6);
    expect(slope({ ...base, run: '3', direction: 'reverse', amount: '60' })).toMatchObject({
      grade: 2,
      n: 50,
    });
    expect(slope({ ...base, run: '3', direction: 'reverse', amount: '-60' }).grade).toBeCloseTo(-2, 6);
    expect(slope({ ...base, run: '3', direction: 'reverse', amount: '0' }).grade).toBe(0);
    expect(slope({ ...base, run: '1', amount: '80' }).drop).toBeCloseTo(12.5, 6);
    expect(slope({ ...base, run: '1', mode: 'percent', amount: '2' }).drop).toBeCloseTo(20, 6);
    expect(slope({ ...base, units: 'imperial', run: '10', amount: '60' }).drop / 25.4).toBeCloseTo(2, 6);
    expect(pitch(1000, 20).n).toBeCloseTo(50, 6);
    expect(fmtSmall(0.00025, 2)).toBe('0.00025');
  });

  it('verifies all 5 ratio presets, level markers and 200-row guard', () => {
    expect(patioRatios).toEqual([40, 50, 60, 80, 100]);
    const m6 = patioMarkers({ ...initial(patio), run: '6', amount: '60', high: '1000' }, '1');
    expect(m6.hasLevel).toBe(true);
    expect(m6.rows.map((r) => r.dropLabel)).toEqual([
      '0 mm',
      '16.67 mm',
      '33.33 mm',
      '50 mm',
      '66.67 mm',
      '83.33 mm',
      '100 mm',
    ]);
    expect(m6.rows[0].levelLabel).toBe('1000 mm');
    expect(m6.rows[6].levelLabel).toBe('900 mm');

    const mPartial = patioMarkers({ ...initial(patio), run: '2.5', amount: '50' }, '1');
    expect(mPartial.rows.map((r) => r.distLabel)).toEqual(['0 m', '1 m', '2 m', '2.5 m']);
    expect(mPartial.rows[3].dropLabel).toBe('50 mm');

    const mBigStep = patioMarkers({ ...initial(patio), run: '3', amount: '60' }, '5');
    expect(mBigStep.rows.map((r) => r.distLabel)).toEqual(['0 m', '3 m']);

    expect(() => patioMarkers({ ...initial(patio), run: '30', amount: '60' }, '0.1')).toThrow(/max 200/);
  });

  it('builds dynamic forward, custom, imperial and reverse charts and survives swaps', () => {
    const base = initial(patio);
    const fwd60 = patioChart(base);
    expect(fwd60.rows).toHaveLength(14);
    expect(fwd60.headers).toEqual(['Length (m)', '1:40 (mm)', '1:60 (mm)', '1:80 (mm)']);
    expect(fwd60.activeCol).toBe(2);

    const fwd50 = patioChart({ ...base, amount: '50' });
    expect(fwd50.headers).toEqual(['Length (m)', '1:40 (mm)', '1:60 (mm)', '1:80 (mm)', '1:50 (mm)']);
    expect(fwd50.activeCol).toBe(4);

    const imp = patioChart({ ...base, units: 'imperial', run: '10', amount: '60' });
    expect(imp.headers[0]).toBe('Length (ft)');
    expect(imp.rows).toHaveLength(14);

    const rev = patioChart({ ...base, direction: 'reverse', run: '3', amount: '60' });
    expect(rev.title).toBe('Measured drop to gradient chart');
    expect(rev.rows).toHaveLength(14);
    expect(patioCalculationSteps({ ...base, direction: 'reverse', run: '3', amount: '60' }).conclusion).toContain('2%');

    let state = { ...base, run: '3', amount: '60', direction: 'forward', mode: 'ratio' };
    for (let i = 0; i < 10; i++) {
      const r = patio.calculate(state, 0);
      state = { ...state, ...r.swap! };
    }
    expect(state.direction).toBe('forward');
    expect(Number(state.amount)).toBeCloseTo(60, 6);
  });
});
