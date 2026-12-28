import { describe, expect, it } from 'vitest';
import {
  computeWorkingDays,
  daysChartValues,
  formatHoursBreakdown,
  futureLocalTime,
  hoursChartValues,
  hoursMoreUnits,
  hoursToDays,
  hoursToDaysChart,
  parseDurationExact,
  readHoursToDays,
} from '../src/lib/hoursToDays';
import {
  computeWeeksBetween,
  formatWeeksAndDays,
  parseUkDate,
  weeksBetween,
  weeksBreakdown,
  weeksReferenceDays,
} from '../src/lib/weeksBetween';
import {
  daysChartValues as d2wChartValues,
  daysMoreUnits,
  daysToWeeks,
  daysToWeeksChart,
  formatDaysToWeeksBreakdown,
  readDaysToWeeks,
  weeksChartValues as w2dChartValues,
} from '../src/lib/daysToWeeks';
import {
  computeGraduation,
  graduation,
  graduationPresets,
  graduationTableRows,
  parseExactIso,
} from '../src/lib/graduation';
import { exact } from '../src/lib/exact';
import { initial, type Values } from '../src/lib/toolForm';

describe('Batch 8 — Hours to Days Calculator', () => {
  it('verifies core conversions, sub-day results, fractions and exact small values', () => {
    expect(formatHoursBreakdown(exact(10))).toBe('10 hours');
    expect(hoursToDays.calculate({ ...initial(hoursToDays), amount: '10' }, 0)).toMatchObject({
      main: '0.42 days',
      detail: '10 hours (less than one full day)',
    });
    expect(formatHoursBreakdown(exact(24))).toBe('1 day');
    expect(formatHoursBreakdown(exact(36))).toBe('1 day 12 hours');
    expect(formatHoursBreakdown(exact(48))).toBe('2 days');
    expect(formatHoursBreakdown(exact(150))).toBe('6 days 6 hours');
    expect(formatHoursBreakdown(exact(150.5))).toBe('6 days 6 hours 30 minutes');
    expect(hoursToDays.calculate(initial(hoursToDays), 0)).toMatchObject({
      main: '6 days 6 hours',
      detail: '6.25 days',
    });
    expect(parseDurationExact('1½').full(false)).toBe('1.5');
    expect(parseDurationExact('1 1/2').full(false)).toBe('1.5');
    expect(formatHoursBreakdown(exact('0.0001'))).not.toBe('0 hours');
    expect(hoursToDays.calculate({ ...initial(hoursToDays), amount: '0.0001' }, 0).main).not.toBe('0 days');
    expect(hoursMoreUnits(exact(150))).toMatchObject({
      minutes: '9,000 minutes',
      seconds: '540,000 seconds',
    });
    expect(hoursMoreUnits(exact(150)).weeks).toContain('0.892857');
  });

  it('verifies reverse conversion, working hours, future local time and 20 swaps', () => {
    expect(readHoursToDays({ direction: 'reverse', amount: '5', extraHours: '', places: '2' }).totalHours.full(false)).toBe('120');
    expect(readHoursToDays({ direction: 'reverse', amount: '1.5', extraHours: '', places: '2' }).totalHours.full(false)).toBe('36');
    expect(readHoursToDays({ direction: 'reverse', amount: '2.25', extraHours: '', places: '2' }).totalHours.full(false)).toBe('54');
    expect(readHoursToDays({ direction: 'reverse', amount: '6', extraHours: '6', places: '2' }).totalHours.full(false)).toBe('150');

    expect(computeWorkingDays(exact(150), '7.5').text).toBe('20 working days');
    expect(computeWorkingDays(exact(150), '8').text).toBe('18 working days and 6 hours');
    expect(computeWorkingDays(exact(150), '10').text).toBe('15 working days');
    expect(computeWorkingDays(exact(150), '12').text).toBe('12 working days and 6 hours');
    expect(computeWorkingDays(exact(10), '0.5').text).toBe('20 working days');

    const f = futureLocalTime('2026-06-01', '12:00', exact(150));
    expect(f.endISO).toBe('2026-06-07');
    expect(f.timeLabel).toBe('18:00');

    let state: Values = { ...initial(hoursToDays), amount: '10', direction: 'forward' };
    for (let i = 0; i < 20; i++) {
      const r = hoursToDays.calculate(state, 0);
      state = { ...state, ...r.swap! };
    }
    expect(state.direction).toBe('forward');
    expect(state.amount).toBe('10');
  });

  it('builds 25 forward chart rows, 21 reverse rows and rejects invalid inputs', () => {
    expect(hoursChartValues).toHaveLength(25);
    expect(daysChartValues).toHaveLength(21);
    expect(hoursToDaysChart(false).rows).toHaveLength(25);
    expect(hoursToDaysChart(true).rows).toHaveLength(21);
    for (const bad of ['', '-1', 'abc', '1/0']) {
      expect(() => hoursToDays.calculate({ ...initial(hoursToDays), amount: bad }, 0)).toThrow();
    }
  });
});

describe('Batch 8 — Weeks Between Dates Calculator', () => {
  it('matches all required civil date, leap-year and inclusive boundaries', () => {
    expect(computeWeeksBetween('01/01/2026', '08/01/2026', false)).toMatchObject({
      totalDays: 7,
      primary: '1 week',
    });
    expect(computeWeeksBetween('01/01/2026', '08/01/2026', true)).toMatchObject({
      totalDays: 8,
      primary: '1 week 1 day',
    });
    expect(computeWeeksBetween('01/01/2026', '31/01/2026', false)).toMatchObject({
      totalDays: 30,
      primary: '4 weeks 2 days',
      decimalWeeks: '4.29',
    });
    expect(computeWeeksBetween('28/02/2024', '01/03/2024', false).totalDays).toBe(2);
    expect(computeWeeksBetween('28/02/2025', '01/03/2025', false).totalDays).toBe(1);
    expect(computeWeeksBetween('01/01/2024', '01/01/2025', false)).toMatchObject({
      totalDays: 366,
      primary: '52 weeks 2 days',
    });
    expect(computeWeeksBetween('01/01/2025', '01/01/2026', false)).toMatchObject({
      totalDays: 365,
      primary: '52 weeks 1 day',
    });
    // UK spring/autumn DST boundaries remain exact calendar days
    expect(computeWeeksBetween('28/03/2027', '29/03/2027', false).totalDays).toBe(1);
    expect(computeWeeksBetween('30/10/2027', '01/11/2027', false).totalDays).toBe(2);
    // Identical and reversed dates
    expect(computeWeeksBetween('10/05/2026', '10/05/2026', false).primary).toBe('0 days');
    expect(computeWeeksBetween('10/05/2026', '10/05/2026', true).primary).toBe('1 day');
    expect(computeWeeksBetween('31/01/2026', '01/01/2026', false)).toMatchObject({
      reversed: true,
      totalDays: 30,
      primary: '4 weeks 2 days',
    });
  });

  it('paginates weekly breakdown cleanly and rejects malformed UK dates', () => {
    const bd = weeksBreakdown('2026-01-01', 30, 0);
    expect(bd.rows).toHaveLength(5);
    expect(bd.rows[0]).toMatchObject({ num: 1, start: '01/01/2026', end: '07/01/2026', days: 7 });
    expect(bd.rows[4]).toMatchObject({ num: 5, start: '29/01/2026', end: '30/01/2026', days: 2 });

    const big = weeksBreakdown('2000-01-01', 3650, 0);
    expect(big.rows).toHaveLength(26);
    expect(big.pageCount).toBeGreaterThan(1);

    expect(formatWeeksAndDays(17)).toBe('2 weeks 3 days');
    expect(weeksReferenceDays).toHaveLength(18);
    expect(weeksBetween.table.rows).toHaveLength(18);
    for (const bad of ['31/02/2026', '2026-01-01', '29/02/2025', '00/01/2026', '']) {
      expect(() => parseUkDate(bad)).toThrow();
    }
  });
});

describe('Batch 8 — Days to Weeks Calculator', () => {
  it('verifies forward, fractional, reverse, carry and More units conversions', () => {
    expect(formatDaysToWeeksBreakdown(exact(7))).toBe('1 week');
    expect(formatDaysToWeeksBreakdown(exact(14))).toBe('2 weeks');
    expect(formatDaysToWeeksBreakdown(exact(20))).toBe('2 weeks 6 days');
    expect(formatDaysToWeeksBreakdown(exact(25))).toBe('3 weeks 4 days');
    expect(formatDaysToWeeksBreakdown(exact(30))).toBe('4 weeks 2 days');
    expect(formatDaysToWeeksBreakdown(exact(100))).toBe('14 weeks 2 days');
    expect(formatDaysToWeeksBreakdown(exact(10.5))).toBe('1 week 3 days 12 hours');
    expect(daysToWeeks.calculate(initial(daysToWeeks), 0)).toMatchObject({
      main: '3 weeks 4 days',
      detail: '3.57 weeks',
    });
    expect(daysToWeeks.calculate({ ...initial(daysToWeeks), amount: '3' }, 0).main).toBe('0.43 weeks');
    expect(daysMoreUnits(exact(25))).toEqual({
      hours: '600 hours',
      minutes: '36,000 minutes',
      seconds: '2,160,000 seconds',
    });

    expect(readDaysToWeeks({ direction: 'reverse', amount: '2.5', extraDays: '', places: '2' }).totalDays.full(false)).toBe('17.5');
    expect(readDaysToWeeks({ direction: 'reverse', amount: '3', extraDays: '4', places: '2' }).totalDays.full(false)).toBe('25');
    expect(readDaysToWeeks({ direction: 'reverse', amount: '52', extraDays: '', places: '2' }).totalDays.full(false)).toBe('364');
    expect(daysToWeeks.calculate({ direction: 'reverse', amount: '1', extraDays: '10', places: '2' }, 0)).toMatchObject({
      main: '17 days',
      detail: expect.stringContaining('2 weeks 3 days'),
    });
  });

  it('survives 20 consecutive swaps without precision drift and builds charts', () => {
    let state: Values = { ...initial(daysToWeeks), amount: '25', direction: 'forward' };
    for (let i = 0; i < 20; i++) {
      const r = daysToWeeks.calculate(state, 0);
      state = { ...state, ...r.swap! };
    }
    expect(state.direction).toBe('forward');
    expect(state.amount).toBe('25');

    expect(d2wChartValues).toHaveLength(31);
    expect(w2dChartValues).toHaveLength(18);
    expect(daysToWeeksChart(false, 'short').rows.length).toBe(14);
    expect(daysToWeeksChart(true).rows).toHaveLength(18);
  });
});

describe('Batch 8 — Graduation Date Calculator', () => {
  it('matches calendar and academic-year estimates including adjustments and exact dates', () => {
    const nowMs = Date.parse('2025-09-15T12:00:00Z');
    expect(
      computeGraduation({ mode: 'calendar', startMonth: '9', amount: '2024', years: '3', extraMonths: '0', endMonth: '6' }, nowMs).endLabel,
    ).toBe('September 2027');
    expect(
      computeGraduation({ mode: 'calendar', startMonth: '1', amount: '2025', years: '2', extraMonths: '0', endMonth: '6' }, nowMs).endLabel,
    ).toBe('January 2027');
    expect(
      computeGraduation({ mode: 'calendar', startMonth: '3', amount: '2025', years: '0', extraMonths: '18', endMonth: '6' }, nowMs).endLabel,
    ).toBe('September 2026');
    expect(
      computeGraduation({ mode: 'calendar', startMonth: '9', amount: '2024', years: '3', extraMonths: '6', endMonth: '6' }, nowMs).endLabel,
    ).toBe('March 2028');

    const ac3 = computeGraduation({ mode: 'academic', startMonth: '9', amount: '2024', years: '3', extraMonths: '0', endMonth: '6' }, nowMs);
    expect(ac3.endLabel).toBe('June 2027');
    expect(ac3.timeline).toEqual([
      { label: 'Year 1', range: 'September 2024 – June 2025' },
      { label: 'Year 2', range: 'September 2025 – June 2026' },
      { label: 'Year 3', range: 'September 2026 – June 2027' },
    ]);
    expect(ac3.status).toBe('in-progress');
    expect(ac3.remainingText).toBe('1 year and 9 months remaining');

    const ac4 = computeGraduation(
      { mode: 'academic', startMonth: '9', amount: '2024', years: '3', extraMonths: '0', endMonth: '6' },
      nowMs,
      { placementMonths: 12 },
    );
    expect(ac4.endLabel).toBe('June 2028');

    // Exact date leap-day clamping
    const leap = computeGraduation(
      { mode: 'calendar', startMonth: '2', amount: '2024', years: '1', extraMonths: '0', endMonth: '6' },
      nowMs,
      { exactStart: parseExactIso('29/02/2024') },
    );
    expect(leap.endLabel).toBe('28 February 2025');
    expect(graduationPresets).toEqual([1, 2, 3, 4, 5, 6]);
    expect(graduationTableRows(initial(graduation))).toHaveLength(6);

    // Status edge cases
    expect(
      computeGraduation({ mode: 'academic', startMonth: '9', amount: '2030', years: '3', extraMonths: '0', endMonth: '6' }, nowMs).status,
    ).toBe('not-started');
    expect(
      computeGraduation({ mode: 'academic', startMonth: '9', amount: '2020', years: '3', extraMonths: '0', endMonth: '6' }, nowMs).status,
    ).toBe('passed');
    expect(() =>
      computeGraduation({ mode: 'academic', startMonth: '9', amount: '2024', years: '0', extraMonths: '0', endMonth: '6' }, nowMs),
    ).toThrow();
    expect(() => parseExactIso('29/02/2025')).toThrow();
  });
});
