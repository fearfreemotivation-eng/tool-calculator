import { it, expect } from 'vitest';
import { birthday, calendarFile } from '../src/lib/birthday';
import { today, stamp, dayMs } from '../src/lib/calendar';
const now = Date.parse('2026-12-27T12:00Z');
const dob = (amount: string, month: string, year = '') => ({
  amount,
  month,
  year,
});
const half = (day: string, month: string, year = '', clock = now) =>
  birthday.calculate(dob(day, month, year), clock);
it('London half birthdays include today, tomorrow and rollover', () => {
  expect(half('1', '1')).toMatchObject({
    main: '1 July 2027',
    detail: 'Thursday',
    countdown: '186 days to go',
  });
  expect(half('27', '6').countdown).toContain('Happy Half Birthday!');
  expect(half('28', '6').countdown).toBe('1 day to go');
  expect(half('26', '6').event).toBe('2027-12-26');
  expect(half('27', '12').cycle?.[0][0]).toContain('Today');
  expect(half('31', '3').event).toBe('2027-09-30');
  expect(half('31', '12').event).toBe('2027-06-30');
  expect(half('31', '8').upcoming?.map((r) => r[0])).toEqual([
    '28 February 2027',
    '29 February 2028',
    '28 February 2029',
  ]);
  expect(half('29', '2', '2024').note).toContain('3½ years old');
  expect(half('29', '2', '2024').note).toContain('29 August 2024');
  expect(half('29', '2').event).toBe('2027-08-29');
  expect(half('25', '12', '2000').note).toContain('26½ years');
  expect(half('25', '12', '2026').note).toBe(
    "London time\nYou'll be 6 months old.",
  );
  expect(half('15', '3', '2000').upcoming).toEqual([
    ['15 September 2027', 'Wednesday', '27½'],
    ['15 September 2028', 'Friday', '28½'],
    ['15 September 2029', 'Saturday', '29½'],
  ]);
  for (const v of [
    dob('31', '4'),
    dob('29', '2', '2025'),
    dob('28', '12', '2026'),
    dob('1', '1', '2'),
  ])
    expect(() => birthday.calculate(v, now)).toThrow();
  expect(calendarFile('2028-02-29', now)).toContain(
    'DTSTART;VALUE=DATE:20280229\r\nDTEND;VALUE=DATE:20280301',
  );
});

import { until, targetDate, upcomingDates, instants } from '../src/lib/until';
it('resolves UK events and elapsed seconds separately', () => {
  expect(upcomingDates(now).map((x) => x.cells)).toEqual([
    ['New Year’s Day', '1 Jan 2027', '5 days'],
    ['Valentine’s Day', '14 Feb 2027', '49 days'],
    ['Halloween', '31 Oct 2027', '308 days'],
    ['Christmas', '25 Dec 2027', '363 days'],
  ]);
  const check = (amount: string, time = '', clock = now, preset = '') =>
    until.calculate({ amount, time, preset }, clock);
  const late = Date.parse('2026-12-27T23:30Z');
  expect(check('2026-12-28', '', late, 'midnight')).toMatchObject({
    main: '30 minutes left',
    detail: 'Until midnight · Tomorrow, 00:00',
  });
  expect(check('2026-12-27', '23:50', late).main).toBe('20 minutes left');
  expect(check('2026-12-27', '23:20', late).timer).toContain('10m 0s elapsed');
  expect(check('2026-12-28', '12:00').main).toBe('1 day left');
  expect(check('2026-12-28', '', stamp('2026-12-28') - 1).main).toBe(
    '1 second left',
  );
  for (const [date, label] of [
    ['2027-01-03', '1 week'],
    ['2027-01-10', '2 weeks'],
    ['2027-01-13', '2 weeks and 3 days'],
  ])
    expect(check(date).detail.split('\n')[0]).toBe(label);
  expect(targetDate('personal', now, '29', '2')).toBe('2028-02-29');
  expect(targetDate('personal', now, '27', '12')).toBe('2026-12-27');
  expect(() => targetDate('personal', now, '31', '4')).toThrow();
  expect(
    check('2027-11-01', '', Date.parse('2027-10-30T23:00Z'), 'midnight').main,
  ).toBe('25 hours left');
  expect(() => instants('2027-03-28', '01:30')).toThrow();
  const [first, second] = instants('2027-10-31', '01:30');
  expect(second - first).toBe(3600000);
});

import { birthYear, range, yearTable } from '../src/lib/birthYear';
import { ageText, completed } from '../src/lib/civil';
it('current, turning, custom dates and exact inclusive bounds', () => {
  const age = (amount = '18', had = 'maybe', asOf = '', mode = 'age') =>
    birthYear.calculate({ amount, had, asOf, mode }, now);
  expect(age('16').main).toBe('2009 or 2010');
  expect(age('19').main).toBe('2006 or 2007');
  expect(age()).toMatchObject({
    main: '2007 or 2008',
    range: '28/12/2007 to 27/12/2008 inclusive',
  });
  expect(age('18', 'yes').range).toBe('01/01/2008 to 27/12/2008 inclusive');
  expect(age('18', 'no').range).toBe('28/12/2007 to 31/12/2007 inclusive');
  expect(age('18', 'maybe', '2026-12-31').main).toBe('2008');
  expect(age('18', 'maybe', '2027-01-01').main).toBe('2008 or 2009');
  for (const [had, answer] of [
    ['maybe', '2001 or 2002'],
    ['yes', '2002'],
    ['no', '2001'],
  ]) {
    expect(age('18', had, '2020-06-15').main).toBe(answer);
    expect(age('18', had, '2020-06-15', 'turn').main).toBe('2002');
  }
  for (const turn of [true, false]) {
    const rows = Array.from(
      { length: 10 },
      (_, i) => yearTable('2026-12-27', i * 10, turn).rows,
    ).flat();
    expect(rows.length).toBe(101);
    rows.forEach((row, i) => {
      expect(row).toEqual([
        String(i),
        String(2026 - i),
        ...(turn ? [] : [String(2025 - i)]),
      ]);
      expect(age(String(i), 'maybe', '', turn ? 'turn' : 'age').main).toBe(
        turn ? String(2026 - i) : 2025 - i + ' or ' + (2026 - i),
      );
    });
  }
  expect(ageText('2008-07-15', '2026-12-27')).toBe(
    '18 years, 5 months and 12 days',
  );
  expect(ageText('2025-01-31', '2025-03-01')).toBe(
    '0 years, 1 month and 1 day',
  );
  expect(completed('2008-02-29', '2025-02-28')).toBe(16);
  expect(completed('2008-02-29', '2025-03-01')).toBe(17);
  for (const ref of ['2024-02-29', '2025-02-28', '2026-12-31', '2027-01-01']) {
    const { start, end } = range(18, ref);
    for (let t = stamp(start) - dayMs; t <= stamp(end) + dayMs; t += dayMs) {
      const date = new Date(t).toISOString().slice(0, 10);
      expect(completed(date, ref) === 18).toBe(date >= start && date <= end);
    }
  }
});

import { birthDate } from '../src/lib/birthDate';
it('real birthdays, all milestones, weekday search, privacy and downloads', () => {
  const result = birthDate.calculate(dob('15', '1', '2000'), now);
  expect(result).toMatchObject({
    main: '19 days left',
    detail: "Friday, 15 January 2027\nYou'll turn 27 years old.",
    reference: 'Your next weekend birthday is Saturday, 15 January 2028.',
  });
  expect(result.note).toContain('26 years, 11 months and 12 days');
  expect(result.note).toContain('Saturday');
  expect(result.special?.join(' ')).toContain('15 January 2015');
  expect(result.special?.join(' ')).toContain('Wednesday, 2 June 2027');
  expect(result.copy).not.toContain('2000');
  expect(result.upcoming).toHaveLength(10);
  const weekdays = [
    'Friday',
    'Saturday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Saturday',
    'Sunday',
    'Monday',
    'Tuesday',
  ];
  weekdays.forEach((day, i) =>
    expect(result.upcoming?.[i]).toEqual([
      '15 Jan ' + (2027 + i),
      day,
      String(i + 27),
    ]),
  );
  const baby = birthDate.calculate(dob('27', '12', '2026'), now);
  expect(baby.main).toBe('Happy Birthday! 🎉');
  expect(baby.milestones?.map((r) => r[0])).toEqual([
    '18',
    '21',
    '30',
    '40',
    '50',
    '60',
    '70',
    '80',
    '90',
    '100',
  ]);
  for (const [age, date] of baby.milestones!)
    expect(date).toContain('27 December ' + (2026 + Number(age)));
  expect(birthDate.calculate(dob('26', '12'), now).event).toBe('2027-12-26');
  expect(birthDate.calculate(dob('28', '12'), now).main).toBe('1 day left');
  expect(birthDate.calculate(dob('28', '12'), now).upcoming?.[0]).toHaveLength(
    2,
  );
  for (const v of [
    dob('31', '4'),
    dob('29', '2', '1900'),
    dob('30', '12', '2026'),
  ])
    expect(() => birthDate.calculate(v, now)).toThrow();
  const file = calendarFile('2026-12-31', now, 'Birthday');
  expect(file).toContain(
    'DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101',
  );
  expect(file).not.toContain('RRULE');
});
it('celebration preference is independent of completed age', () => {
  const leap = (rule: string, current = '2027-02-27') =>
    birthDate.calculate({ ...dob('29', '2', '2000'), rule }, stamp(current));
  expect(leap('feb').event).toBe('2027-02-28');
  expect(leap('march').event).toBe('2027-03-01');
  expect(leap('actual').event).toBe('2028-02-29');
  expect(leap('feb', '2027-02-28').detail).toContain(
    'Celebrating your 27th birthday',
  );
  expect(leap('feb', '2027-02-28').note).toContain('26 years');
  expect(leap('actual').special?.[0]).toContain('2029');
  expect(leap('actual').special?.[1]).toEqual(leap('feb').special?.[1]);
  const dates = leap('actual', '2096-03-01').upcoming!;
  expect(dates[0][0]).toBe('29 Feb 2104');
  expect(dates[9][0]).toBe('29 Feb 2140');
  expect(today(Date.parse('2027-06-30T23:00Z'))).toBe('2027-07-01');
});
