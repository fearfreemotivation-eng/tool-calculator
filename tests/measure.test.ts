import { expect, it } from 'vitest';
import { initialEntry, read } from '../src/lib/readings';
import { weightTable, weightRanges } from '../src/lib/weight';
import { heightTable } from '../src/lib/height';
import { angleTable } from '../src/lib/angle';
import { areaTable } from '../src/lib/area';
import type { Entry } from '../src/lib/measure';

function run(id: keyof typeof read, raw: string, changes: Partial<Entry> = {}) {
  return read[id]({ ...initialEntry(id), raw, ...changes });
}
it.each([
  ['63.5029318', '10 st 0 lb'],
  ['66.67807839', '10 st 7 lb'],
  ['63.5029', '10 st 0 lb'],
])('carries rounded pounds at two decimal places for %s kg', (raw, expected) => {
  expect(run('weight', raw, { places: 2 }).main).toBe(expected);
});
it.each([
  ['60', '9 st 6.28 lb'],
  ['65', '10 st 3.30 lb'],
  ['70', '11 st 0.32 lb'],
  ['75', '11 st 11.35 lb'],
  ['80', '12 st 8.37 lb'],
  ['90', '14 st 2.42 lb'],
  ['100', '15 st 10.46 lb'],
])('weight %s kg', (raw, expected) => {
  const range = weightRanges('kg').find(r => +raw >= r.first && +raw <= r.last)!;
  expect(weightTable('kg', range.first).rows).toContainEqual([raw, expected]);
  expect(run('weight', raw).main).toBe(expected.replace('3.30 ', '3.3 '));
});
it.each([
  ['100', '7 st 2 lb'],
  ['260', '18 st 8 lb'],
  ['280', '20 st 0 lb'],
  ['0', '0 st 0 lb'],
  ['13.9999', '1 st 0 lb'],
])('%s lb', (raw, expected) => {
  expect(run('weight', raw, { mode: 'lb' }).main).toBe(expected);
});
it('separate stone and pounds, rounding and negatives', () => {
  expect(run('weight', '10', { mode: 'st', extra: '' }).main).toBe('63.5 kg');
  expect(run('weight', '10', { mode: 'st', extra: '14' })).toMatchObject({
    main: '69.85 kg',
    detail: '10 st 14 lb = 11 st 0 lb · 154 lb total · 11 st',
  });
  expect(run('weight', '7', { mode: 'st', extra: '2' }).main).toBe('45.36 kg');
  expect(run('weight', '70', { places: 3 }).main).toBe('11 st 0.324 lb');
  expect(run('weight', '13.5', { mode: 'lb', places: 0 }).main).toBe(
    '1 st 0 lb',
  );
  expect(() => run('weight', '1', { mode: 'st', extra: '-1' })).toThrow();
});
it.each([
  ['5 ft 0 in', '60', '152.40'],
  ['5 ft 4 in', '64', '162.56'],
  ['5 ft 6 in', '66', '167.64'],
  ['5 ft 8 in', '68', '172.72'],
  ['5 ft 10 in', '70', '177.80'],
  ['6 ft 0 in', '72', '182.88'],
  ['6 ft 2 in', '74', '187.96'],
])('height %s', (label, raw, cm) => {
  expect(heightTable.rows).toContainEqual([label, raw, cm]);
  expect(run('height', raw, { mode: 'in' }).main).toBe(label);
});
it('height notation, rounding and unit choices', () => {
  for (const raw of ['5′10″', `5'10"`])
    expect(run('height', raw).main).toBe('177.8 cm');
  expect(run('height', '5.10', { mode: 'ft' }).detail).toContain('155.448 cm');
  expect(run('height', '178').main).toBe('5 ft 10.08 in');
  expect(run('height', '1.78', { mode: 'm' }).detail).toContain('70.08 in');
  expect(run('height', '71.999', { mode: 'in' }).main).toBe('6 ft 0 in');
  for (const extra of ['-1', 'bad','Infinity','1,2','1.2.3'])
    expect(() => run('height', '5', { mode: 'pair', extra })).toThrow();
  for (const [extra,cm] of [['','152.4'],['12','182.88'],['13','185.42'],['24.5','214.63']])
    expect(run('height','5',{mode:'pair',extra}).main).toBe(cm+' cm');
  expect(() => run('height', '0')).toThrow();
});
it.each([
  ['0', '0', '0'],
  ['10', 'π/18', '0.174533'],
  ['30', 'π/6', '0.523599'],
  ['45', 'π/4', '0.785398'],
  ['60', 'π/3', '1.047198'],
  ['90', 'π/2', '1.570796'],
  ['100', '5π/9', '1.745329'],
  ['180', 'π', '3.141593'],
  ['360', '2π', '6.283185'],
])('angle %s°', (raw, exact, value) => {
  expect(angleTable.rows).toContainEqual([raw + '°', exact, value]);
  const result = run('angle', raw);
  expect(result.main).toBe(exact + ' rad');
  expect(result.detail).toContain(value + ' rad');
  expect(run('angle', exact, { mode: 'rad' }).main).toBe(raw + ' °');
});
it('negative, large, fractional and reverse angles', () => {
  expect(run('angle', '-45').main).toBe('−π/4 rad');
  expect(run('angle', '450').main).toBe('5π/2 rad');
  expect(run('angle', '22.5').main).toBe('π/8 rad');
  expect(run('angle', '10', { places: 0 }).detail).toBe('Decimal: 0 rad');
  expect(run('angle', '10', { places: 10 }).detail).toContain('0.1745329252');
  expect(run('angle', 'pi/2', { mode: 'rad' }).main).toBe('90 °');
  for (const raw of ['π/0', 'pi/0', 'π/', '1/0'])
    expect(() => run('angle', raw, { mode: 'rad' })).toThrow();
});
it.each([
  ['3 × 4', '12', '1/12'],
  ['6 × 6', '36', '0.25'],
  ['8 × 10', '80', '5/9'],
  ['10 × 12', '120', '5/6'],
  ['12 × 12', '144', '1'],
  ['24 × 12', '288', '2'],
  ['24 × 36', '864', '6'],
])('area %s', (size, n, ft) => {
  expect(areaTable.rows).toContainEqual([size, n, ft]);
  const [raw, extra] = size.split(' × ');
  expect(run('area', raw, { extra }).main).toBe(n + ' in²');
});
it('tile, round top, triangle and quantities', () => {
  const tile = run('area', '600', { unit: 'mm', second: 'mm', extra: '300' });
  expect(tile.main).toBe('279 in²');
  expect(tile.detail).toContain('1,800 cm²');
  expect(run('area', '12', { mode: 'circle', extra: '' }).main).toBe(
    '113.1 in²',
  );
  expect(
    run('area', '1', {
      mode: 'triangle',
      unit: 'ft',
      extra: '6',
      quantity: '2',
    }).main,
  ).toBe('72 in²');
  expect(
    run('area', '1', { unit: 'yd', extra: '30.48', second: 'cm' }).main,
  ).toBe('432 in²');
  expect(
    read.area({ ...initialEntry('area'), raw: '1', unit: 'm', extra: '1', second: 'm' }).more,
  ).toContain('1 m²');
  for (const bad of ['0', '-1', '', 'bad']) {
    for (const key of ['raw', 'extra', 'quantity'])
      expect(() => run('area', '1', { [key]: bad })).toThrow();
  }
  expect(() => run('area', '1', { quantity: '1.5' })).toThrow();
});
for (const id of Object.keys(read) as (keyof typeof read)[]) {
  it.each(['', 'invalid', ' '])('reject ' + id + ' input "%s"', (raw) =>
    expect(() => run(id, raw)).toThrow(),
  );
  if (id !== 'angle')
    it('reject negative ' + id, () => expect(() => run(id, '-1')).toThrow());
}
