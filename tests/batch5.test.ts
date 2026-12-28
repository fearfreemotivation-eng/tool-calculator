import { it, expect } from 'vitest';
import { forms } from '../src/lib/forms';
import { initial, type Values } from '../src/lib/toolForm';
import { completed, range, yearTable } from '../src/lib/birthYear';
import { today } from '../src/lib/calendar';
import { customary } from '../src/lib/cups';
import { slope } from '../src/lib/patio';
import { freeze, calibrate } from '../src/lib/freezing';
const now = Date.parse('2026-12-21T12:00Z');
const rows = {
  gramCups:["30|0.2366","50|0.3943","60|0.4732","90|0.7098","100|0.7886","120|0.9464","125|0.9858","150|1.1829","180|1.4195","200|1.5773","240|1.8927","250|1.9716","300|2.3659"],
  mlCups: [
    '15|0.06|1⁄16|0.0634',
    '30|0.12|⅛|0.1268',
    '50|0.2|5⁄24|0.2113',
    '60|0.24|¼|0.2536',
    '80|0.32|⅓|0.3381',
    '100|0.4|5⁄12|0.4227',
    '120|0.48|½|0.5072',
    '125|0.5|25⁄48|0.5283',
    '150|0.6|⅝|0.634',
    '200|0.8|5⁄6|0.8454',
    '240|0.96|1|1.0144',
    '250|1|25⁄24|1.0567',
    '500|2|25⁄12|2.1134',
  ],
  birthYear: [
    '16|2010|2009',
    '17|2009|2008',
    '18|2008|2007',
    '19|2007|2006',
    '20|2006|2005',
    '21|2005|2004',
  ],
  patio: [
    '1|25|16.67|12.5',
    '1.2|30|20|15',
    '2|50|33.33|25',
    '2.4|60|40|30',
    '3|75|50|37.5',
    '3.6|90|60|45',
    '4|100|66.67|50',
    '4.8|120|80|60',
    '5|125|83.33|62.5',
    '6|150|100|75',
    '7|175|116.67|87.5',
    '8|200|133.33|100',
    '9|225|150|112.5',
    '10|250|166.67|125',
  ],
  freezing: [
    '10 ml|36 min',
    '15 ml|54 min',
    '20 ml|1 hr 12 min',
    '30 ml|1 hr 48 min',
    '50 ml|3 hr 1 min',
    '100 ml|6 hr 1 min',
    '200 ml|12 hr 3 min',
  ],
};
type Id = keyof typeof rows;
function run(id: Id, v: Values = {}, time = now) {
  const form = forms[id];
  return form.calculate({ ...initial(form), ...v }, time);
}
for (const id of Object.keys(rows) as Id[]) {
  const table = id === 'birthYear' ? yearTable(today(now),16) : forms[id].table;
  rows[id].forEach((row, i) =>
    it(id + ' reference ' + row, () =>
      expect(table.rows[i].join('|')).toBe(row),
    ),
  );
  it(id + ' invalid inputs', () => {
    for (const amount of ['', ' ', '-1', 'word', 'Infinity'])
      expect(() => run(id, { amount })).toThrow();
  });
}
it('uses the chart for each ingredient and accurate practical differences', () => {
  expect(customary.full()).toBe('236.5882365');
  const us=(amount:string,ingredient='Plain flour')=>run('gramCups',{amount,ingredient,basis:'us'});
  for(const [ingredient,amount,value] of [
    ['Plain flour','60','½ cup'],['Plain flour','120','1 cup'],['Plain flour','180','1½ cups'],
    ['Granulated sugar','198','1 cup'],['Granulated sugar','99','½ cup'],['Butter','113','½ cup'],
    ['Packed brown sugar','213','1 cup'],['Unsifted icing sugar','113','1 cup']
  ]) expect(us(amount,ingredient).main).toBe(value);
  expect(us('100')).toMatchObject({main:'0.8333 cups',detail:expect.stringContaining('≈ ⅞ cup · 5 g over')});
  expect(us('100','Granulated sugar').main).toBe('0.5051 cups');
  expect(run('gramCups', { basis: 'metric' }).main).toBe('0.9464 cups');
  expect(run('gramCups', { basis: 'custom', custom: '60' }).main).toBe(
    '2 cups',
  );
  expect(run('gramCups', { amount: '0' }).main).toBe('0 cups');
  expect(() => run('gramCups', { ingredient: 'Unknown' })).toThrow();
  expect(run('gramCups', run('gramCups', { amount: '100' }).swap).main).toBe(
    '100 g',
  );
});
it('distinguishes exact fractions from nearby scoops', () => {
  expect(run('mlCups')).toMatchObject({
    main: '0.32 cups',
    exactText:'8⁄25 cup',
    detail: 'Almost ⅓ cup\nA full ⅓ cup holds about 3.33 ml more.',
  });
  expect(run('mlCups', { basis: 'label' }).detail).not.toContain('≈');
  expect(run('mlCups', { amount: '250' }).main).toBe('1 cup');
  expect(run('mlCups', { amount: '0' }).main).toBe('0 cups');
  expect(
    run('mlCups', { direction: 'reverse', amount: '⅓', places: '2' }).main,
  ).toBe('83.33 ml');
  expect(run('mlCups', { basis: 'us', places: '6' }).main).toBe('0.33814 cups');
  for (const basis of ['us', 'label', 'metric']) {
    const first = run('mlCups', { basis });
    const back = run('mlCups', { basis, ...first.swap });
    expect(back.main).toBe('80 ml');
    expect(run('mlCups', { basis, ...back.swap }).main).toBe(first.main);
  }
  for (const id of ['mlCups', 'gramCups'] as const)
    for (const custom of ['0', '-1', ''])
      expect(() => run(id, { basis: 'custom', custom })).toThrow();
});
it('birth year fixtures, birthday today and invalid dates', () => {
  expect(run('birthYear').main).toBe('2007 or 2008');
  expect(run('birthYear').range).toContain(
    '22/12/2007 to 21/12/2008 inclusive',
  );
  expect(run('birthYear', { had: 'yes' }).main).toBe('2008');
  expect(run('birthYear', { had: 'no' }).main).toBe('2007');
  expect(run('birthYear', { mode: 'turn', had: 'no' }).main).toBe('2008');
  expect(run('birthYear', { amount: '19', had: 'no' }).main).toBe('2006');
  expect(run('birthYear', { amount: '0', had: 'yes' }).main).toBe('2026');
  expect(completed('2008-12-21', '2026-12-21')).toBe(18);
  expect(() => completed('2027-01-01', '2026-12-21')).toThrow();
  expect(() => completed('2009-02-29', '2026-12-21')).toThrow();
  for (const amount of ['2.5', '9999'])
    expect(() => run('birthYear', { amount })).toThrow();
});
it('rolls the London table forward and handles leap birthdays on 1 March', () => {
  const dec = Date.parse('2026-12-31T23:59:59Z');
  expect(() => run('birthYear', { had: 'no' }, dec)).toThrow();
  expect(yearTable(today(dec),16).rows[2]).toEqual(['18', '2008', 'None']);
  expect(yearTable(today(dec + 1000),16).rows[2]).toEqual(['18', '2009', '2008']);
  expect(completed('2008-02-29', '2026-02-28')).toBe(17);
  expect(completed('2008-02-29', '2026-03-01')).toBe(18);
  expect(range(17, '2026-02-28').start).toBe('2008-02-29');
  expect(range(18, '2024-02-29').end).toBe('2006-02-28');
});
it('pitch ratios, edge levels, signed grade, units and invalid runs', () => {
  const base = initial(forms.patio);
  expect(run('patio').main).toBe('50 mm');
  expect(run('patio').copy).toBe('50 mm (1 in 60)');
  expect(
    slope({ ...base, run: '4.8', amount: '80', high: '1200' }),
  ).toMatchObject({ drop: 60, low: 1140 });
  expect(slope({ ...base, direction: 'reverse', amount: '60' })).toMatchObject({
    grade: 2,
    n: 50,
  });
  expect(run('patio', { direction: 'reverse', amount: '0' }).main).toBe('Flat');
  expect(run('patio', { mode: 'rate', amount: '-20' }).main).toBe('-60 mm');
  expect(run('patio', { mode: 'percent', amount: '2' }).main).toBe('60 mm');
  expect(run('patio', { units: 'imperial', run: '10' }).main).toBe('2 in');
  expect(run('patio', run('patio').swap).main).toBe('1.67%');
  for (const runLength of ['0', '-2', ''])
    expect(() => run('patio', { run: runLength })).toThrow();
  expect(() => run('patio', { amount: '0' })).toThrow();
});
it('models each cavity and calibrates with time to solid', () => {
  expect(run('freezing').main).toBe('1 hr 12 min');
  expect(run('freezing', { amount: '100' }).main).toBe('6 hr 1 min');
  expect(run('freezing', { amount: '100', start: '5' }).main).toBe('5 hr 26 min');
  expect(run('freezing', { count: '10' })).toMatchObject({
    main: '1 hr 12 min',
    detail: expect.stringContaining('assumed heat transfer rate'),
  });
  expect(run('freezing', { start: '68', startUnit: 'F' }).main).toBe('1 hr 12 min');
  expect(freeze(20, 0, -18, 0.1).cooling).toBe(0);
  const k = calibrate(20, 20, -18, 75);
  expect(freeze(20, 20, -18, k).total).toBeCloseTo(4500);
  expect(
    run('freezing', { mode: 'timing', observed: '75' }).detail,
  ).toContain('Calibrated heat transfer rate');
  for (const v of [
    { count: '0' },
    { count: '1.2' },
    { start: '-1' },
    { freezer: '0' },
    { freezer: '5' },
    { k: '0' },
    { k: '-1' },
    { amount: '0' },
    { mode: 'timing', observed: '0' },
  ] as Values[])
    expect(() => run('freezing', v)).toThrow();
});
