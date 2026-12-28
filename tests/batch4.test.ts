import { ounceReading, ounceChart, ounceAmount } from '../src/lib/fluidOz';
import { bytesChart, bytesUnitsText } from '../src/lib/bytes';
import { mbByteLabel, mbChart, mbCompareLines, mbFractionalNote, mbPresets, mbUnitsText } from '../src/lib/megabytes';
import { jugDensities } from '../src/lib/jug';
import { expect, it } from 'vitest';
import { forms } from '../src/lib/forms';
import { initial, type Values } from '../src/lib/toolForm';
import { exact } from '../src/lib/exact';
import { byteCount, formatLimitPercent, limitSummary } from '../src/lib/storage';
import { estimate } from '../src/lib/linear';
import { splitWeight } from '../src/lib/pounds';
const tables = {
  bytes: [
    ['1', '0.000001', '0.0000009537'],
    ['100', '0.0001', '0.000095'],
    ['1,000', '0.001', '0.000954'],
    ['1,024', '0.001024', '0.000977'],
    ['10,000', '0.01', '0.009537'],
    ['100,000', '0.1', '0.095367'],
    ['500,000', '0.5', '0.476837'],
    ['1,000,000', '1', '0.953674'],
    ['1,048,576', '1.048576', '1'],
    ['2,000,000', '2', '1.907349'],
    ['5,000,000', '5', '4.768372'],
    ['5,242,880', '5.24288', '5'],
    ['10,000,000', '10', '9.536743'],
    ['25,000,000', '25', '23.841858'],
    ['100,000,000', '100', '95.367432'],
  ],
  megabytes: [
    ['0.1', '100,000', '104,857.6'],
    ['0.25', '250,000', '262,144'],
    ['0.5', '500,000', '524,288'],
    ['1', '1,000,000', '1,048,576'],
    ['2', '2,000,000', '2,097,152'],
    ['2.5', '2,500,000', '2,621,440'],
    ['5', '5,000,000', '5,242,880'],
    ['10', '10,000,000', '10,485,760'],
    ['15', '15,000,000', '15,728,640'],
    ['20', '20,000,000', '20,971,520'],
    ['25', '25,000,000', '26,214,400'],
    ['50', '50,000,000', '52,428,800'],
    ['100', '100,000,000', '104,857,600'],
    ['500', '500,000,000', '524,288,000'],
    ['1000', '1,000,000,000', '1,048,576,000'],
  ],
  fluidOz: [
    ['½', '14.21', '14.79'],
    ['1', '28.41', '29.57'],
    ['2', '56.83', '59.15'],
    ['3', '85.24', '88.72'],
    ['4', '113.65', '118.29'],
    ['5', '142.07', '147.87'],
    ['6', '170.48', '177.44'],
    ['8', '227.3', '236.59'],
    ['10', '284.13', '295.74'],
    ['12', '340.96', '354.88'],
    ['16', '454.61', '473.18'],
    ['20', '568.26', '591.47'],
    ['120', '3,409.57', '3,548.82'],
  ],
  pounds: [
    ['0.1', '0.220462'],
    ['0.2', '0.440925'],
    ['0.5', '1.102311'],
    ['1', '2.204623'],
    ['2', '4.409245'],
    ['5', '11.023113'],
    ['10', '22.046226'],
    ['70', '154.323584'],
  ],
  linear: [
    ['1', '12', '0.3048'],
    ['2', '24', '0.6096'],
    ['3', '36', '0.9144'],
    ['5', '60', '1.524'],
    ['6', '72', '1.8288'],
    ['8', '96', '2.4384'],
    ['10', '120', '3.048'],
    ['12', '144', '3.6576'],
    ['15', '180', '4.572'],
    ['20', '240', '6.096'],
    ['25', '300', '7.62'],
    ['30', '360', '9.144'],
    ['50', '600', '15.24'],
    ['75', '900', '22.86'],
    ['100', '1,200', '30.48'],
  ],
};
type Id = keyof typeof tables;
function run(id: Id, changes: Values = {}) {
  const form = forms[id];
  return form.calculate({ ...initial(form), ...changes }, 0);
}
for (const id of Object.keys(tables) as Id[]) {
  tables[id].forEach((row, i) =>
    it(id + ' row ' + row[0], () =>
      expect(forms[id].table.rows[i]).toEqual(row),
    ),
  );
  it(id + ' rejects invalid input', () => {
    for (const amount of [' ', '', '-1', 'oops', '1,2'])
      expect(() => run(id, { amount })).toThrow();
    expect(run(id, { amount: '0' }).main).toMatch(/^0 /);
  });
}
it('retains huge byte counts, bits and exact clipboard text', () => {
  const size = '123456789012345678901234567890123456';
  const result = run('bytes', { amount: size, places: '2' });
  expect(result.copy).toBe('123456789012345678901234567890.123456 MB');
  expect(result.detail).toContain(
    (BigInt(size) * 8n).toLocaleString('en-GB') + ' bits',
  );
  expect(run('megabytes', { amount: result.swap!.amount }).copy).toBe(size);
  expect(() => run('bytes', { amount: '1.5' })).toThrow();
  expect(run('bytes', { amount: '1', places: '2' }).main).toBe('0.000001 MB');
  expect(run('bytes', { amount: '1048576' })).toMatchObject({
    main: '1.048576 MB',
    detail: '1 MiB · 8,388,608 bits',
  });
  expect(run('bytes', run('bytes').swap).main).toBe('1,000,000 B');
});
it('checks the raw byte count against exact limits', () => {
  for (const [amount, expected] of [
    ['5242880', '242,880 B over'],
    ['5000000', 'Exactly at the limit'],
    ['5000001', '1 B over'],
    ['4999999', '1 B spare'],
  ]) {
    expect(run('bytes', { amount, places: '2', limit: '5' }).detail).toContain(
      expected,
    );
  }
  expect(() => run('bytes', { limit: '-1' })).toThrow();
  expect(() => limitSummary(1000n, '0')).toThrow();
  expect(() => limitSummary(1000n, '-5')).toThrow();
  expect(() => limitSummary(1000n, 'abc')).toThrow();
  expect(bytesUnitsText({ amount: '1,000,000', places: '6' })).toBe(
    '0.953674 MiB\n1,000 KB\n0.001 GB\n8,000,000 bits',
  );
  expect(limitSummary(4200000n, '5')).toMatchObject({
    state: 'fit',
    percent: '84%',
    fill: 84,
    headline: 'Your file fits the upload limit.',
    subline: '84% used · 800 KB remaining',
  });
  expect(limitSummary(6200000n, '5')).toMatchObject({
    state: 'over',
    percent: '124%',
    fill: 100,
    headline: 'Your file is 1.2 MB too large.',
    subline: '124% used · Reduce the file size by at least 1.2 MB.',
  });
  expect(limitSummary(4999999n, '5')).toMatchObject({
    state: 'fit',
    headline: 'Your file fits the upload limit.',
  });
  expect(limitSummary(4999999n, '5').subline).toContain('1 byte remaining');
  expect(formatLimitPercent(4999999n, 5000000n)).not.toBe('100%');
  expect(limitSummary(5000000n, '5')).toMatchObject({
    state: 'exact',
    percent: '100%',
    fill: 100,
    headline: 'Your file fits the upload limit exactly.',
    subline: '100% used · 0 bytes remaining',
  });
  expect(limitSummary(5000001n, '5')).toMatchObject({
    state: 'over',
    fill: 100,
    headline: 'Your file is 1 byte too large.',
  });
  expect(formatLimitPercent(5000001n, 5000000n)).not.toBe('100%');
  expect(limitSummary(5242880n, '5').headline).toBe('Your file is 242.88 KB (242,880 B) too large.');
  expect(bytesChart(true).rows).toHaveLength(15);
  expect(bytesChart(true).headers).toEqual(['Size', 'MB in bytes', 'MiB in bytes']);
  for (const [size, mbText, mibText] of bytesChart(true).rows) {
    expect(mbText).toBe(byteCount(size, 'MB').full());
    expect(mibText).toBe(byteCount(size, 'MiB').full());
  }
});
it('uses decimal text and floors fractional limits only for copy', () => {
  expect(run('megabytes', { amount: '2.5' }).copy).toBe('2500000');
  expect(byteCount('25', 'MiB').minus(byteCount('25')).full()).toBe(
    '1,214,400',
  );
  expect(run('megabytes', { amount: '0.0000015' })).toMatchObject({
    main: '1.5 B',
    copy: '1',
  });
  expect(run('megabytes', { amount: '.000000000000001' })).toMatchObject({
    main: '0.000000001 B',
    copy: '0',
  });
  expect(run('megabytes', { amount: '0.0000001', unit: 'MiB' }).main).toBe(
    '0.1048576 B',
  );
  expect(run('megabytes', run('megabytes').swap).main).toBe('1 MB');
  expect(mbByteLabel('0.5', 'MB')).toBe('500,000 bytes');
  expect(mbByteLabel('1', 'MB')).toBe('1,000,000 bytes');
  expect(mbByteLabel('1.5', 'MB')).toBe('1,500,000 bytes');
  expect(mbByteLabel('2.5', 'MB')).toBe('2,500,000 bytes');
  expect(mbByteLabel('5', 'MB')).toBe('5,000,000 bytes');
  expect(mbByteLabel('10', 'MB')).toBe('10,000,000 bytes');
  expect(mbByteLabel('25', 'MB')).toBe('25,000,000 bytes');
  expect(mbByteLabel('100', 'MB')).toBe('100,000,000 bytes');
  expect(mbByteLabel('1', 'MiB')).toBe('1,048,576 bytes');
  expect(mbByteLabel('5', 'MiB')).toBe('5,242,880 bytes');
  expect(mbByteLabel('10', 'MiB')).toBe('10,485,760 bytes');
  expect(mbByteLabel('25', 'MiB')).toBe('26,214,400 bytes');
  expect(mbByteLabel('0.000001', 'MB')).toBe('1 byte');
  expect(mbByteLabel('0.0000009', 'MB')).toBe('0.9 bytes');
  expect(mbByteLabel('0.0000015', 'MB')).toBe('1.5 bytes');
  expect(mbByteLabel('0.00000001', 'MB')).toBe('0.01 bytes');
  expect(mbUnitsText({ amount: '1', unit: 'MB' })).toBe('1,000 KB\n8,000,000 bits\n0.001 GB\n0.953674 MiB');
  expect(mbCompareLines('5')).toEqual([
    '5 MB = 5,000,000 bytes',
    '5 MiB = 5,242,880 bytes',
    'Difference = 242,880 bytes',
  ]);
  expect(mbFractionalNote({ amount: '5', unit: 'MB', direction: 'forward' })).toBe('');
  expect(mbFractionalNote({ amount: '0.0000009', unit: 'MB', direction: 'forward' })).toContain('less than one whole byte');
  expect(mbFractionalNote({ amount: '0.0000015', unit: 'MB', direction: 'forward' })).toContain('1 whole byte');
  expect(mbPresets(true, 'MB').map(([label]) => label)).toEqual([
    '500,000 bytes', '1,000,000 bytes', '2,500,000 bytes', '5,000,000 bytes', '10,000,000 bytes', '25,000,000 bytes',
  ]);
  expect(mbPresets(true, 'MiB')[1]).toEqual(['1,048,576 bytes', '1048576']);
  expect(mbChart(false, 'MiB').headers).toEqual(['Size', 'MiB in bytes', 'MB in bytes']);
  expect(mbChart(true, 'MB').rows).toHaveLength(15);
  expect(mbChart(true, 'MiB').headers).toEqual(['Bytes', 'MiB', 'MB']);
});
it('fluid volumes, density and reverse', () => {
  expect(ounceChart({direction:'reverse'}).rows).toEqual([
    ['5', '0.18', '0.17'],
    ['10', '0.35', '0.34'],
    ['15', '0.53', '0.51'],
    ['25', '0.88', '0.85'],
    ['30', '1.06', '1.01'],
    ['50', '1.76', '1.69'],
    ['100', '3.52', '3.38'],
    ['125', '4.4', '4.23'],
    ['150', '5.28', '5.07'],
    ['200', '7.04', '6.76'],
    ['250', '8.8', '8.45'],
    ['500', '17.6', '16.91'],
    ['1000', '35.2', '33.81'],
  ]);
  expect(run('fluidOz', { amount: '120' }).swap?.amount).toBe('3409.5675');
  expect(ounceReading({...initial(forms.fluidOz), amount:'120', places:'10'}).american).toBe('3,548.8235475 ml');
  expect(ounceReading({...initial(forms.fluidOz), amount:'8', places:'7'}).american).toBe('236.5882365 ml');
  expect(
    run('fluidOz', { direction: 'reverse', amount: '568.26125' }).main,
  ).toBe('20 fl oz');
  expect(run('fluidOz', { direction: 'reverse', amount: '100' }).main).toBe(
    '3.52 fl oz',
  );
  for (const density of ['', '0', '-2', 'a'])
    expect(() => run('fluidOz', { mode: 'weight', ingredient: 'Custom', density })).toThrow();
  expect(run('fluidOz', { mode: 'weight', ingredient: 'Custom', density: '2' }).swap?.amount).toBe(
    '14.1747615625',
  );
  expect(run('fluidOz', { amount: '0.000001', places: '0' }).main).not.toMatch(
    /^0 /,
  );
});
it('converts kilos both ways and carries displayed remainders', () => {
  expect(run('pounds').main).toBe('0.440925 lb');
  expect(run('pounds', { amount: '1' }).main).toBe('2.204623 lb');
  expect(run('pounds', { amount: '0.45359237' }).main).toBe('1 lb');
  expect(run('pounds', { amount: '1', direction: 'reverse', places: '8' }).main).toBe('0.45359237 kg');
  expect(exact(0.2).over(0.45359237).times(16).show(4)).toBe('7.0548');
  expect(run('pounds', { amount: '5' }).main).toBe('11.023113 lb');
  expect(run('pounds', { amount: '70', places: '2' }).detail).toContain(
    '11 st 0.32 lb',
  );
  expect(run('pounds', { amount: '100' }).main).toBe('220.462262 lb');
  expect(run('pounds', { amount: '1', direction: 'reverse' }).main).toBe(
    '0.453592 kg',
  );
  expect(splitWeight(exact('15.9999999'), 16, 6, 'lb', 'oz')).toBe('1 lb 0 oz');
  expect(splitWeight(exact('13.9999999'), 14, 6, 'st', 'lb')).toBe('1 st 0 lb');
  expect(run('pounds', { amount: '.00000000001' }).main).not.toMatch(/^0 /);
});
const plan = (v: Values) =>
  estimate({
    amount: '10',
    inches: '0',
    quantity: '1',
    stock: '2.4',
    waste: '0',
    ...v,
  });
it('net skirting, exact multiples and costs', () => {
  expect(run('linear').main).toBe('10 ft');
  expect(plan({ waste: '10' }).order.over('.3048').full()).toBe('11');
  const room = plan({
    amount: '0',
    run1: '4',
    run1Unit: 'm',
    run1Qty: '2',
    run2: '3000',
    run2Unit: 'mm',
    run2Qty: '2',
    opening1: '800',
    opening1Unit: 'mm',
    opening1Qty: '1',
    waste: '10',
    price: '8',
    basis: 'board',
  });
  expect(room.net.full()).toBe('13.2');
  expect(room.order.full()).toBe('14.52');
  expect(room.boards).toBe(7n);
  expect(room.cost?.full()).toBe('56');
  expect(
    plan({ amount: '0', run1: '7.2', run1Unit: 'm', run1Qty: '1' }).minimum,
  ).toBe(3n);
  expect(
    plan({
      amount: '0',
      run1: '1',
      run1Unit: 'yd',
      run1Qty: '1',
      inches: '6',
    }).net.full(),
  ).toBe('1.0668');
  expect(
    plan({
      stock: 'custom',
      stockUnit: 'mm',
      customStock: '3048',
      price: '2',
    }).cost?.full(),
  ).toBe('6.096');
});
it('validates openings and stock', () => {
  const gap = { opening1: '10', opening1Qty: '1', opening1Unit: 'ft' };
  expect(plan(gap).boards).toBe(0n);
  expect(() => plan({ ...gap, opening1: '11' })).toThrow();
  for (const change of [
    { stock: 'custom', customStock: '0', stockUnit: 'ft' },
    { quantity: '0' },
    { quantity: '1.5' },
    { waste: '-1' },
    { price: '-1' },
  ] as Values[])
    expect(() => plan(change)).toThrow();
});
it('counts whole cuts and reuses offcuts', () => {
  const opts = { joints: 'no', stock: '8ft', quantity: '3', amount: '5' };
  expect(plan(opts).boards).toBe(3n);
  expect(
    plan({ ...opts, run1: '3', run1Unit: 'ft', run1Qty: '3' }).boards,
  ).toBe(3n);
  expect(plan({ ...opts, amount: '9' }).warning).toContain('longer');
  expect(plan({ ...opts, amount: '4', quantity: '1000000' }).boards).toBe(
    500000n,
  );
});
it('formats estimated prices and flags incomplete extra rows', () => {
  expect(run('linear', { price: '2.25', basis: 'board' }).detail).toContain(
    '£4.50',
  );
  expect(run('linear', { price: '0', basis: 'metre' }).detail).toContain(
    '£0.00',
  );
  expect(() => plan({ run1: '', run1Qty: '1', run1Unit: 'ft' })).toThrow();
  expect(
    plan({ opening1: '1', opening1Unit: 'ft', opening1Qty: '1', joints: 'no' })
      .warning,
  ).toContain('separate lengths');
});
it('uses exact text below display precision', () => {
  expect(run('bytes', { amount: '1048576', places: '2' }).copy).toBe(
    '1.048576 MB',
  );
  expect(run('fluidOz', { places: '6', amount: '120' }).main).toBe(
    '3,409.5675 ml',
  );
  expect(run('megabytes', { amount: '25', unit: 'MiB' }).copy).toBe('26214400');
  expect(run('pounds', { amount: '0.000001', places: '0' }).main).not.toBe(
    '0 lb',
  );
});

const ounces = initial(forms.fluidOz);
it.each([['½','0.5'], ['1½','1.5'], ['2½','2.5'], ['1 ½','1.5'], ['1/2','0.5'], ['1 1/2','1.5'], ['1 1⁄2','1.5'], ['0.5','0.5'], ['1.5','1.5']])(
  'reads %s as an exact ounce amount', (amount, expected) => {
    expect(ounceReading({...ounces, amount}).key).toBe(expected);
  },
);
it.each(['1/0','1/','-½','0.5½','1 2','1,2','NaN'])('rejects %s', amount => {
  expect(() => ounceAmount(amount)).toThrow();
});
it('uses exact fluid ounce constants and reports density-specific errors', () => {
  const cases: [string, string, string][] = [
    ['1', '28.41 ml', '29.57 ml'],
    ['8', '227.3 ml', '236.59 ml'],
    ['12', '340.96 ml', '354.88 ml'],
    ['20', '568.26 ml', '591.47 ml'],
    ['120', '3,409.57 ml', '3,548.82 ml'],
  ];
  for (const [amount, ukResult, usResult] of cases) {
    expect(ounceReading({ ...ounces, amount })).toMatchObject({ main: ukResult, american: usResult });
  }
  for (const density of ['', '0', '-2', 'a', '1,2']) {
    expect(() => ounceReading({ ...ounces, mode: 'weight', ingredient: 'Custom', density }))
      .toThrow('Enter the ingredient density above zero in g/ml.');
  }
  expect(() => ounceReading({ ...ounces, mode: 'weight', ingredient: 'Custom', density: '', amount: 'abc' }))
    .toThrow('Enter a number of zero or more.');
  expect(ounceReading({ ...ounces, direction: 'reverse', amount: '120' }).american).toBe('4.06 fl oz');
});
it('rounds half up, retains tiny values and uses the UK swap convention', () => {
  expect(ounceReading({...ounces, mode:'weight', ingredient:'Custom', density:'28.349523125', amount:'1.005'}).main).toBe('1.01 ml');
  expect(ounceReading({...ounces, amount:'0.0000000001'}).american).not.toMatch(/^0 /);
  let state = {...ounces, amount:'1 1/2', places:'0'};
  for (let i=0; i<12; i++) {
    const forward = ounceReading(state);
    expect(forward.swap.amount).toBe('42.61959375');
    const back = ounceReading({...state, ...forward.swap});
    expect(back.swap.amount).toBe('1.5');
    state = {...state, ...back.swap};
  }
});
it('shares all 20 ingredient densities including the corrected oats weight', () => {
  expect(Object.keys(jugDensities)).toHaveLength(20);
  expect(jugDensities['Rolled oats']).toBe(89 / 236.5882365);
});
it.each([...Object.keys(jugDensities), 'Custom'])('checks both charts and exact swaps for %s', ingredient => {
  const state = {...ounces, ingredient, mode:'weight', density:'1.37', amount:'1/3'};
  const factor = 28.349523125 / (jugDensities[ingredient] ?? 1.37);
  for (const direction of ['forward','reverse']) {
    const v = {...state, direction};
    const chart = ounceChart(v);
    expect(chart.headers.join(' ')).not.toMatch(/fluid/i);
    expect(chart.rows).toHaveLength(13);
    for (const [raw, value] of chart.rows) {
      const n = raw === '½' ? 0.5 : Number(raw);
      const expected = direction === 'reverse' ? n / factor : n * factor;
      expect(value).toBe(expected.toLocaleString('en-GB',{maximumFractionDigits:2}));
      expect(ounceReading({...v,amount:raw}).main.split(' ')[0]).toBe(value);
    }
    const reading = ounceReading(v);
    expect(reading.american).toBe('');
    expect(ounceReading({...v,...reading.swap}).swap.amount).toBe('1/3');
  }
});
