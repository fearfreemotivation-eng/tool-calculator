import { it, expect } from 'vitest';
import { forms } from '../src/lib/forms';
import { initial, type Values } from '../src/lib/toolForm';
import { timing } from '../src/lib/exam';
import { exact } from '../src/lib/exact';
import {
  forwardSizes,
  reverseSizes,
  tbCalculation,
  tbChart,
  tbChartTitle,
  tbComparison,
  tbPresets,
  tbUnitsText,
} from '../src/lib/terabytes';
import {
  months,
  yearRange,
  toHebrew,
  toGregorian,
  hebrewLabel,
} from '../src/lib/hebrewDates';
const rows = {
  mpg: [
    '5|1.77|2.13',
    '10|3.54|4.25',
    '15|5.31|6.38',
    '20|7.08|8.50',
    '25|8.85|10.63',
    '30|10.62|12.75',
    '35|12.39|14.88',
    '40|14.16|17.01',
    '45|15.93|19.13',
    '50|17.70|21.26',
    '55|19.47|23.38',
    '60|21.24|25.51',
    '65|23.01|27.63',
    '70|24.78|29.76',
    '80|28.32|34.01',
  ],
  exam: [
    '15 min|3 min 45 sec|18 min 45 sec',
    '30 min|7 min 30 sec|37 min 30 sec',
    '45 min|11 min 15 sec|56 min 15 sec',
    '1 hr|15 min|1 hr 15 min',
    '1 hr 15 min|18 min 45 sec|1 hr 33 min 45 sec',
    '1 hr 30 min|22 min 30 sec|1 hr 52 min 30 sec',
    '1 hr 45 min|26 min 15 sec|2 hrs 11 min 15 sec',
    '2 hrs|30 min|2 hrs 30 min',
    '2 hrs 15 min|33 min 45 sec|2 hrs 48 min 45 sec',
    '2 hrs 30 min|37 min 30 sec|3 hrs 7 min 30 sec',
    '2 hrs 45 min|41 min 15 sec|3 hrs 26 min 15 sec',
    '3 hrs|45 min|3 hrs 45 min',
    '3 hrs 15 min|48 min 45 sec|4 hrs 3 min 45 sec',
    '3 hrs 30 min|52 min 30 sec|4 hrs 22 min 30 sec',
    '3 hrs 45 min|56 min 15 sec|4 hrs 41 min 15 sec',
    '4 hrs|1 hr|5 hrs',
  ],
  knots: [
    '1|1.15|1.85',
    '5|5.75|9.26',
    '10|11.51|18.52',
    '15|17.26|27.78',
    '20|23.02|37.04',
    '25|28.77|46.3',
    '30|34.52|55.56',
    '35|40.28|64.82',
    '40|46.03|74.08',
    '45|51.79|83.34',
    '50|57.54|92.6',
    '60|69.05|111.12',
    '70|80.55|129.64',
    '80|92.06|148.16',
    '100|115.08|185.2',
  ],
  terabytes: [
    '0.25 GB|0.00025 TB',
    '1 GB|0.001 TB',
    '10 GB|0.01 TB',
    '32 GB|0.032 TB',
    '64 GB|0.064 TB',
    '128 GB|0.128 TB',
    '256 GB|0.256 TB',
    '500 GB|0.5 TB',
    '512 GB|0.512 TB',
    '750 GB|0.75 TB',
    '1,000 GB|1 TB',
    '1,024 GB|1.024 TB',
    '2,000 GB|2 TB',
    '4,000 GB|4 TB',
    '8,000 GB|8 TB',
  ],
  hebrew: [
    'Tishri|12 September 2026',
    'Heshvan|12 October 2026',
    'Kislev|11 November 2026',
    'Tevet|11 December 2026',
    'Shevat|9 January 2027',
    'Adar I|8 February 2027',
    'Adar II|10 March 2027',
    'Nisan|8 April 2027',
    'Iyar|8 May 2027',
    'Sivan|6 June 2027',
    'Tamuz|6 July 2027',
    'Av|4 August 2027',
    'Elul|3 September 2027',
  ],
};
type Id = keyof typeof rows;
function run(id: Id, v: Values = {}) {
  const form = forms[id];
  return form.calculate(
    { ...initial(form), ...v },
    Date.parse('2026-12-22T12:00Z'),
  );
}
for (const id of Object.keys(rows) as Id[]) {
  it(id + ' table length', () =>
    expect(forms[id].table.rows).toHaveLength(rows[id].length),
  );
  rows[id].forEach((row, i) =>
    it(id + ' ' + row, () =>
      expect(forms[id].table.rows[i].join('|')).toBe(row),
    ),
  );
  it(id + ' rejects blank, negative and invalid input', () => {
    for (const amount of id === 'exam' ? ['-1', 'word'] : ['', ' ', '-1', 'word'])
      expect(() => run(id, { amount })).toThrow();
    if (id === 'exam') {
      expect(() => run(id, { amount: '', minutes: '' })).toThrow();
      expect(() => run(id, { amount: ' ', minutes: ' ' })).toThrow();
    }
  });
}
it('compares gallons, consumption, zero and reverse', () => {
  expect(run('mpg')).toMatchObject({
    main: '14.16 km/L',
    detail: '7.06 L/100 km\nYour car can travel about 14.16 km on one litre of fuel.',
  });
  expect(run('mpg', { gallon: 'US' }).main).toBe('17.01 km/L');
  expect(run('mpg', { amount: '15', direction: 'reverse' }).main).toBe(
    '42.37 UK MPG',
  );
  expect(run('mpg', { amount: '0' }).detail).toContain('Not defined at 0');
  expect(run('mpg', { amount: '0', places: '2' }).main).toBe('0.00 km/L');
  expect(run('mpg', { places: '6' }).main).toBe('14.160248 km/L');
});
it('applies one allowance, retaining seconds and exact fractional seconds', () => {
  expect(timing('0', '90', '25', '09:00')).toMatchObject({
    totalMinutes: '112.5',
    finish: '10:52:30',
    extraMinutes: '22.5',
  });
  expect(timing('2', '0', '25', '13:30').finish).toBe('16:00:00');
  expect(timing('0', '45', '10', '10:00').finish).toBe('10:49:30');
  expect(timing('1', '0', '25', '23:30').finish).toBe('00:45:00 next day');
  expect(timing('0', '1', '0', '23:59').finish).toBe('00:00:00 next day');
  expect(timing('0', '1', '12.5')).toMatchObject({
    extra: '00:00:07.5',
    finish: '',
  });
  expect(timing('1', '0', '0').total).toBe('01:00:00');
  for (const v of [
    { amount: '0', minutes: '0' },
    { amount: '', minutes: '' },
    { minutes: '-2' },
    { minutes: '0.5' },
    { rate: '-1' },
    { rate: '' },
    { start: '24:00' },
    { start: '10:60' },
  ] as Values[])
    expect(() => run('exam', v)).toThrow();
  expect(timing('1', '', '25').extraNatural).toBe('15 min');
  expect(timing('', '45', '10').totalNatural).toBe('49 min 30 sec');
});
it('shows knots, wind, metric measurements, reverse and precision', () => {
  expect(run('knots')).toMatchObject({
    main: '57.54 mph',
    detail: '92.6 km/h · 25.72 m/s',
  });
  expect(run('knots', { places: '3' }).main).toBe('57.539 mph');
  expect(run('knots', { places: '0' }).main).toBe('58 mph');
  expect(run('knots', { amount: '20' }).main).toBe('23.02 mph');
  expect(run('knots', { direction: 'reverse', amount: '60' }).main).toBe(
    '52.14 kn',
  );
  expect(run('knots', { amount: '0' }).main).toBe('0 mph');
});
it('keeps decimal and binary conversions exact in both directions', () => {
  expect(run('terabytes', { amount: '0.25' }).copy).toBe('0.00025 TB');
  expect(run('terabytes', { amount: '0' }).main).toBe('0 TB');
  expect(run('terabytes', { amount: '1024' }).main).toBe('1.024 TB');
  expect(run('terabytes', { amount: '1024', mode: 'binary' }).main).toBe(
    '1 TiB',
  );
  expect(
    run('terabytes', { amount: '2.5', direction: 'reverse' }),
  ).toMatchObject({ main: '2,500 GB', copy: '2500 GB' });
  expect(
    run('terabytes', { amount: '2', mode: 'binary', direction: 'reverse' })
      .main,
  ).toBe('2,048 GiB');
  expect(run('terabytes', { amount: '0.000000000001' }).main).toBe(
    '0.000000000000001 TB',
  );
  expect(run('terabytes', { amount: '0.25', mode: 'binary' }).main).toBe(
    '0.000244140625 TiB',
  );
  // Expanded units for 1 TB (1,000 GB)
  expect(tbUnitsText({ amount: '1000', mode: 'decimal', direction: 'forward' })).toBe(
    '1,000,000 MB\n1,000,000,000 KB\n1,000,000,000,000 bytes\nApproximately 931.32 GiB\nApproximately 0.9095 TiB',
  );
  // Dynamic calculation steps
  expect(tbCalculation({ amount: '512', mode: 'decimal', direction: 'forward' })).toMatchObject({
    formula: 'TB = GB ÷ 1,000',
    start: '512 GB',
    equation: '512 ÷ 1,000 = 0.512',
    result: '512 GB = 0.512 TB',
  });
  // Storage comparisons
  expect(tbComparison({ amount: '512', mode: 'decimal', direction: 'forward' })).toMatchObject({
    summary: '512 GB = 0.512 TB',
    percentText: '51.2% of 1 TB',
    detail: 'You would need another 488 GB to reach 1 TB.',
    fill: 51.2,
  });
  expect(tbComparison({ amount: '1500', mode: 'decimal', direction: 'forward' })).toMatchObject({
    summary: '1,500 GB = 1.5 TB',
    percentText: '150% of 1 TB',
    detail: "That's one full terabyte and another 500 GB.",
    fill: 100,
  });
  expect(tbComparison({ amount: '1000', mode: 'decimal', direction: 'forward' }).detail).toBe(
    'Exactly one full terabyte.',
  );
  expect(tbComparison({ amount: '512', mode: 'binary', direction: 'forward' })).toMatchObject({
    percentText: '50% of 1 TiB',
    detail: 'You would need another 512 GiB to reach 1 TiB.',
  });
  // All 60 rows across 4 chart states
  for (const mode of ['decimal', 'binary']) {
    const div = mode === 'binary' ? 1024n : 1000n;
    const [small, big] = mode === 'binary' ? ['GiB', 'TiB'] : ['GB', 'TB'];
    for (const reverse of [false, true]) {
      const chart = tbChart(mode, reverse);
      expect(chart.rows).toHaveLength(15);
      expect(tbChartTitle(mode, reverse)).toBe(
        reverse ? `${big} to ${small} conversion chart` : `${small} to ${big} conversion chart`,
      );
      const inputs = reverse ? reverseSizes : forwardSizes;
      inputs.forEach((n, i) => {
        const expectedOut = reverse ? exact(n).times(div).full() : mode === 'binary' ? exact(n).over(div).show(7) : exact(n).over(div).full();
        expect(chart.rows[i]).toEqual([
          `${exact(n).full()} ${reverse ? big : small}`,
          `${expectedOut} ${reverse ? small : big}`,
        ]);
      });
    }
  }
  // Presets in both modes and directions
  expect(tbPresets('decimal', false).map(([l]) => l)).toEqual([
    '64 GB', '128 GB', '256 GB', '512 GB', '1,000 GB', '1,024 GB',
  ]);
  expect(tbPresets('binary', true).map(([l]) => l)).toEqual([
    '0.5 TiB', '1 TiB', '2 TiB', '4 TiB', '8 TiB', '16 TiB',
  ]);
  // 20 consecutive swaps without precision drift
  for (const mode of ['decimal', 'binary']) {
    let state: Values = { amount: '1000', mode, direction: 'forward' };
    for (let i = 0; i < 20; i++) {
      const res = run('terabytes', state);
      state = { ...state, ...res.swap };
    }
    expect(state.direction).toBe('forward');
    expect(state.amount).toBe('1000');
  }
});
it('changes dates only on a manual sunset choice and returns the previous evening', () => {
  expect(run('hebrew', { amount: '11/09/2026', sunset: 'after' }).main).toBe(
    '1 Tishri 5787',
  );
  expect(toGregorian('1', 'Adar II', '5787')).toMatchObject({
    date: '10/03/2027',
    evening: '09/03/2027',
  });
  expect(yearRange('5787')).toMatchObject({
    first: '12/09/2026',
    last: '01/10/2027',
  });
  expect(months('5786').has('Adar II')).toBe(false);
  expect(months('5786').has('Adar')).toBe(true);
  expect(months('5787').size).toBe(13);
  for (const [date, label] of [
    ['11/09/2026', '29 Elul 5786'],
    ['12/09/2026', '1 Tishri 5787'],
    ['22/12/2026', '12 Tevet 5787'],
    ['08/02/2027', '1 Adar I 5787'],
    ['10/03/2027', '1 Adar II 5787'],
    ['01/10/2027', '29 Elul 5787'],
    ['02/10/2027', '1 Tishri 5788'],
  ]) {
    const h = toHebrew(date);
    expect(hebrewLabel(h)).toBe(label);
    expect(toGregorian(h.day, h.month, h.year).date).toBe(date);
  }
});
it('validates calendar edges, impossible days, leap days and year limits', () => {
  expect(hebrewLabel(toHebrew('14/09/1939'))).toBe('1 Tishri 5700');
  expect(hebrewLabel(toHebrew('11/09/2140'))).toBe('29 Elul 5900');
  expect(toGregorian('29', 'Elul', '5900').date).toBe('11/09/2140');
  expect(toGregorian('1', 'Tishri', '5700').date).toBe('14/09/1939');
  expect(() => toHebrew('11/09/2140', true)).toThrow();
  expect(() => toHebrew('29/02/2024')).not.toThrow();
  for (const d of [
    '13/09/1939',
    '12/09/2140',
    '31/04/2027',
    '29/02/2026',
    '00/00/0000',
    '0',
  ])
    expect(() => toHebrew(d)).toThrow();
  for (const y of ['5699', '5901', '0', ''])
    expect(() => yearRange(y)).toThrow();
  for (const day of ['', '0', '30', '31', '-1'])
    expect(() => toGregorian(day, 'Adar II', '5787')).toThrow();
  expect(() => toGregorian('1', 'Adar II', '5786')).toThrow();
});
