import { it, expect } from 'vitest';
import { forms } from '../src/lib/forms';
import { initial, type Values } from '../src/lib/toolForm';
import { calendarFile, half } from '../src/lib/birthday';
import { instants, targetDate,upcomingDates } from '../src/lib/until';
import { days, today } from '../src/lib/calendar';
import { pintChart, pintInput } from '../src/lib/pints';
import { powerAt } from '../src/lib/power';
const now = Date.parse('2027-03-28T00:00Z');
function run(id: keyof typeof forms, v: Values = {}, time = now) {
  const f = forms[id];
  return f.calculate({ ...initial(f), ...v }, time);
}
const cases = {
  kilos: Array.from({ length: 25 }, (_, i) => i + 1).flatMap(st => {
    const row = `${st} st 0 lb|${(st * 6.35029318).toFixed(2)}`;
    return st === 10 ? [row, '10 st 7 lb|66.68'] : [row];
  }),
  pints: [
    '½|0.284|0.237',
    '1|0.568|0.473',
    '1½|0.852|0.710',
    '2|1.137|0.946',
    '3|1.705|1.420',
    '4|2.273|1.893',
    '5|2.841|2.366',
    '6|3.410|2.839',
    '8|4.546|3.785',
    '10|5.683|4.732',
    '12|6.819|5.678',
    '16|9.092|7.571',
    '20|11.365|9.464',
  ],
  birthday: [
    '01/01/2026|01/07/2026',
    '29/02/2024|29/08/2024',
    '31/03/2026|30/09/2026',
    '31/08/2026|28/02/2027',
    '31/08/2027|29/02/2028',
    '25/12/2026|25/06/2027',
  ],
  power: [
    '0.5|115|92',
    '1|230|184',
    '2|460|368',
    '3|690|552',
    '5|1,150|920',
    '6|1,380|1,104',
    '8|1,840|1,472',
    '10|2,300|1,840',
    '13|2,990|2,392',
    '16|3,680|2,944',
    '20|4,600|3,680',
    '25|5,750|4,600',
    '32|7,360|5,888',
    '40|9,200|7,360',
    '50|11,500|9,200',
  ],
  until: [
   'New Year’s Day|1 Jan 2027|5 days','Valentine’s Day|14 Feb 2027|49 days','Halloween|31 Oct 2027|308 days','Christmas|25 Dec 2027|363 days',
  ],
};
for (const id of Object.keys(cases) as (keyof typeof cases)[]) {
  it(id + ' reference rows', () =>
    expect((id==='until'?upcomingDates(Date.parse('2026-12-27')).map(e=>e.cells):forms[id].table.rows).map((r) => r.join('|'))).toEqual(cases[id]),
  );
  it(id + ' rejects missing input', () =>
    expect(() => run(id, { amount: '' })).toThrow(),
  );
}
it('stone comparison, zero, precision and carry', () => {
  expect(run('kilos').detail).toBe('140 lb total · 10 st');
  expect(run('kilos', { amount: '12', lb: ' ' }).main).toBe('76.2 kg');
  expect(run('kilos', { lb: '14' })).toMatchObject({
    main: '69.85 kg',
    key: '11 st 0 lb',
    detail: '10 st 14 lb = 11 st 0 lb · 154 lb total · 11 st',
  });
  expect(run('kilos', { lb: '27.999' }).detail).toContain('11 st 13.999 lb');
  expect(run('kilos', { lb: '29.5' }).key).toBe('12 st 1.5 lb');
  expect(run('kilos', { mode: 'decimal', amount: '10.7' }).main).toBe(
    '67.95 kg',
  );
  expect(run('kilos', { amount: '0', lb: '0' }).main).toBe('0 kg');
  expect(
    run('kilos', { mode: 'kg', amount: String(13.99999 * 0.45359237) }).main,
  ).toBe('1 st 0 lb');
  expect(run('kilos', { places: '4', lb: '7' }).main).toBe('66.6781 kg');
  expect(() => run('kilos', { amount: '10.5' })).toThrow(
    'Use whole stones. For 10.5 st, choose Decimal stone.',
  );
  for (const v of [
    { amount: '-1' },
    { amount: '.5' },
    { lb: '-1' },
    { lb: 'bad' },
  ] as Values[])
    expect(() => run('kilos', v)).toThrow();
});
it('pint standards, fractions, milk bottles and exact swaps', () => {
  for (const standard of ['UK', 'US']) {
    const a = run('pints', { standard, amount: '2 1/2', places: '0' });
    expect(run('pints', { standard, ...a.swap }).main).toBe(
      '2.5 ' + standard + ' pints',
    );
  }
  expect(run('pints', { amount: '½' }).detail).toContain('284 ml');
  expect(run('pints', { amount: '1/2', standard: 'US' }).detail).toContain(
    '237 ml',
  );
  expect(run('pints', { amount: '4' }).detail).toContain('2,273 ml');
  expect(run('pints').main).toBe('0.568 L');
  expect(run('pints', { amount: '2', places: '7' }).main).toBe('1.1365225 L');
  expect(run('pints', { direction: 'reverse', places: '4' }).main).toBe(
    '1.7598 UK pints',
  );
  for (const amount of ['-1', '1/0', ' '])
    expect(() => run('pints', { amount })).toThrow();
});
it('checks all common litre quantities against independently rounded values', () => {
  expect(pintChart(true).rows.map(row => row.join('|'))).toEqual([
    '0.1|0.176|0.211',
    '0.25|0.440|0.528',
    '0.5|0.880|1.057',
    '0.75|1.320|1.585',
    '1|1.760|2.113',
    '1.5|2.640|3.170',
    '2|3.520|4.227',
    '2.5|4.399|5.283',
    '3|5.279|6.340',
    '4|7.039|8.454',
    '5|8.799|10.567',
    '8|14.078|16.907',
    '10|17.598|21.134',
  ]);
});

it.each(['UK', 'US'])('keeps exact %s amounts through 20 swaps', standard => {
  for (const amount of ['1/3', '1½', '0.00000000001', '1000000000']) {
    let state: Values = {standard, amount};
    const start = run('pints', state);
    for (let i = 0; i < 20; i++) {
      const result = run('pints', {...state, places: String(i % 11)});
      state = {...state, ...result.swap};
      expect(pintInput(state.amount, 3)).not.toBe('0');
    }
    expect(run('pints', state)).toEqual(start);
  }
  for (const row of cases.pints) {
    const [amount, uk, us] = row.split('|');
    expect(run('pints', {standard, amount}).main).toBe((standard === 'UK' ? uk : us) + ' L');
  }
  expect(run('pints', {standard, direction:'reverse'}).main).toBe(
    standard === 'UK' ? '1.760 UK pints' : '2.113 US pints',
  );
});

it.each([['½','0.5'],['1½','1.5'],['2½','2.5'],['1/2','0.5'],['1 1/2','1.5']])(
  'converts %s like %s', (amount, decimal) => {
    expect(run('pints', {amount})).toEqual(run('pints', {amount:decimal}));
  },
);

it('rounds ml only for display and handles small, large and invalid values', () => {
  expect(run('pints').detail).toBe('568 ml · UK imperial');
  expect(run('pints', {standard:'US'}).detail).toBe('473 ml · US liquid');
  expect(run('pints', {amount:'0'}).main).toBe('0 L');
  expect(run('pints', {amount:'0.000001'}).detail).toBe('0.000568 ml · UK imperial');
  expect(run('pints', {amount:'1,000,000'}).main).toBe('568,261.25 L');
  expect(run('pints', {amount:'½'}).swap?.amount).toBe('0.284130625');
  expect(run('pints', {amount:'½',standard:'US'}).swap?.amount).toBe('0.2365882365');
  expect(run('pints', {amount:'4'}).swap?.amount).toBe('2.273045');
  expect(() => run('pints', {amount:'1/0'})).toThrow(/cannot be zero/);
  expect(() => run('pints', {amount:'-1½'})).toThrow(/Negative/);
  for (const amount of ['1/', '1//2', '½½', '1 1/'])
    expect(() => run('pints', {amount})).toThrow(/fraction/);
});

it('leap dates, calendar clamping, newborn and same day', () => {
  expect(half('2000-02-29')).toBe('2000-08-29');
  expect(() => half('1900-02-29')).toThrow();
  expect(days('2026-01-01', half('2026-01-01'))).toBe(181);
  expect(run('birthday', { month: '2', amount: '29' }).main).toBe('29 August 2027');
  expect(run('birthday', { month: '8', amount: '31' }).main).toBe('29 February 2028');
  expect(run('birthday', { month: '9', amount: '28' })).toMatchObject({detail:'Sunday',countdown:'🎉 Happy Half Birthday!\nYour half birthday is today.'});
  const baby = run('birthday', { year: '2027', month: '3', amount: '28' });
  expect(baby.main).toBe('28 September 2027');
  expect(baby.note).toContain('6 months old');
  expect(baby.note).not.toContain('First half birthday');
  expect(calendarFile(baby.event!, now)).toContain(
    'DTSTART;VALUE=DATE:20270928\r\nDTEND;VALUE=DATE:20270929',
  );
  for (const v of [
    { month: '13' },
    { month: '0' },
    { amount: '31', month: '4' },
    { year: '2028' },
    { year: '23' },
    { amount: '0' },
  ] as Values[])
    expect(() => run('birthday', v)).toThrow();
});
it('DC, single and balanced AC, VA and reverse', () => {
  expect(run('power', { mode: 'dc', volts: '12' }).main).toBe('60 W');
  expect(run('power', { amount: '13' }).main).toBe('2,990 W');
  const v = { mode: 'three', volts: '400', amount: '10', factor: '0.8' };
  expect(run('power', v).main).toBe('5,542.56 W');
  expect(run('power', { ...v, ...run('power', v).swap }).main).toBe('10 A');
  expect(powerAt(5, 230, 0.8)).toEqual({ va: 1150, watts: 920 });
  expect(run('power', { factor: '' }).main).toBe('1,150 VA');
  expect(run('power', { factor: '0' }).swap).toBeUndefined();
  expect(run('power', { amount: '0' }).main).toBe('0 W');
  for (const v of [
    { volts: '0' },
    { volts: '-1' },
    { factor: '-1' },
    { factor: '1.1' },
    { amount: '-1' },
    { factor: '0', direction: 'reverse' },
  ] as Values[])
    expect(() => run('power', v)).toThrow();
});
it('keeps the London time lookup within four-digit years', () => {
  expect(instants('9999-12-30', '23:59')).toHaveLength(1);
  expect(() => instants('9999-12-31')).toThrow('Choose an earlier date.');
  expect(() => instants('10000-01-01')).toThrow('Choose an earlier date.');
});
it('spring gap, autumn fold and elapsed time', () => {
  expect(() => instants('2027-03-28', '01:30')).toThrow();
  expect(instants('2027-10-31', '01:30')).toEqual(
    ['00', '01'].map((h) => Date.parse('2027-10-31T' + h + ':30Z')),
  );
  expect(run('until', { amount: '2027-03-29' }).timer).toContain(
    '0d 23h 0m 0s',
  );
  expect(
    run('until', { amount: '2027-11-01' }, Date.parse('2027-10-30T23:00Z'))
      .timer,
  ).toContain('1d 1h');
  expect(() => instants('2027-02-29')).toThrow();
  expect(() => instants('2027-03-01', '24:00')).toThrow();
});
it('fixed London midnight, holidays, elapsed and today', () => {
  const before = Date.parse('2027-06-01T22:59:59Z'),
    v = { amount: '2027-06-02' };
  expect(today(before)).toBe('2027-06-01');
  expect(targetDate('midnight', before)).toBe(v.amount);
  expect(run('until', v, before).copy).toContain('1s left');
  expect(run('until', v, before + 1000).main).toBe('0 days · Today');
  expect(run('until', v, before + 86401000).main).toBe('1 day ago');
  expect(targetDate('christmas', Date.parse('2027-12-25'))).toBe('2027-12-25');
  expect(targetDate('christmas', Date.parse('2027-12-26'))).toBe('2028-12-25');
  expect(targetDate('newyear', now)).toBe('2028-01-01');
  expect(targetDate('midnight', Date.parse('2027-12-31'))).toBe('2028-01-01');
});
