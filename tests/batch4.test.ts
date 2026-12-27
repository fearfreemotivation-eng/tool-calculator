import { expect, it } from 'vitest';
import { forms } from '../src/lib/forms';
import { initial, type Values } from '../src/lib/toolForm';
import { exact } from '../src/lib/exact';
import { byteCount } from '../src/lib/storage';
import { estimate } from '../src/lib/linear';
import { splitWeight } from '../src/lib/pounds';
const tables = {
  bytes: [
    ['1', '0.000001', '0.00000095367431640625'],
    ['1,024', '0.001024', '0.0009765625'],
    ['500,000', '0.5', '0.476837158203125'],
    ['1,000,000', '1', '0.95367431640625'],
    ['1,048,576', '1.048576', '1'],
    ['5,242,880', '5.24288', '5'],
  ],
  megabytes: [
    ['0.5', '500,000', '524,288'],
    ['1', '1,000,000', '1,048,576'],
    ['2.5', '2,500,000', '2,621,440'],
    ['5', '5,000,000', '5,242,880'],
    ['10', '10,000,000', '10,485,760'],
    ['25', '25,000,000', '26,214,400'],
    ['100', '100,000,000', '104,857,600'],
  ],
  fluidOz: [
    ['1', '28.4130625', '29.5735295625'],
    ['2', '56.826125', '59.147059125'],
    ['4', '113.65225', '118.29411825'],
    ['8', '227.3045', '236.5882365'],
    ['12', '340.95675', '354.88235475'],
    ['16', '454.609', '473.176473'],
    ['20', '568.26125', '591.47059125'],
    ['120', '3,409.5675', '3,548.8235475'],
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
    ['1', '0.3048'],
    ['3', '0.9144'],
    ['6', '1.8288'],
    ['8', '2.4384'],
    ['10', '3.048'],
    ['12', '3.6576'],
    ['20', '6.096'],
    ['50', '15.24'],
    ['100', '30.48'],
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
});
it('fluid volumes, density and reverse', () => {
  expect(run('fluidOz', { amount: '120' }).detail).toContain(
    'UK 3,409.5675 ml · US 3,548.8235475 ml',
  );
  expect(run('fluidOz', { amount: '8' }).detail).toContain('US 236.5882365 ml');
  expect(
    run('fluidOz', { direction: 'reverse', amount: '568.26125' }).main,
  ).toBe('20 UK fl oz');
  expect(run('fluidOz', { direction: 'reverse', amount: '100' }).main).toBe(
    '3.52 UK fl oz',
  );
  for (const density of ['', '0', '-2', 'a'])
    expect(() => run('fluidOz', { mode: 'weight', density })).toThrow();
  expect(run('fluidOz', { mode: 'weight', density: '2' }).detail).toContain(
    '14.1747615625 ml',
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
    '3,409.5675 UK ml',
  );
  expect(run('megabytes', { amount: '25', unit: 'MiB' }).copy).toBe('26214400');
  expect(run('pounds', { amount: '0.000001', places: '0' }).main).not.toBe(
    '0 lb',
  );
});
