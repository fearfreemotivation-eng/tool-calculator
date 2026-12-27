import { expect, it } from 'vitest';
import { angle, angleTable } from '../src/lib/angle';
import { initialEntry } from '../src/lib/readings';

const run = (raw: string, mode = 'deg', places = 6) =>
  angle({ ...initialEntry('angle'), raw, mode, places });
const degrees = [
  0, 10, 15, 30, 45, 60, 90, 100, 120, 135, 150, 180, 210, 225, 240, 270, 300,
  315, 330, 360,
];
const symbols = [
  '0',
  'π/18',
  'π/12',
  'π/6',
  'π/4',
  'π/3',
  'π/2',
  '5π/9',
  '2π/3',
  '3π/4',
  '5π/6',
  'π',
  '7π/6',
  '5π/4',
  '4π/3',
  '3π/2',
  '5π/3',
  '7π/4',
  '11π/6',
  '2π',
];

it('checks the complete chart against independent fractions and decimal rounding', () => {
  expect(angleTable.rows).toEqual(
    degrees.map((d, i) => [
      d + '°',
      symbols[i],
      String(Number(((d / 180) * Math.PI).toFixed(6))),
    ]),
  );
  degrees.forEach((d, i) => {
    expect(run(symbols[i], 'rad').key).toBe(String(d));
    expect(run(String(d)).main).toBe(symbols[i] + ' rad');
  });
});

it.each([
  ['22.5', 'π/8'],
  ['-90', '−π/2'],
  ['450', '5π/2'],
  ['−450', '−5π/2'],
  ['-0', '0'],
])('keeps %s signed and unreduced by revolutions', (raw, symbol) => {
  expect(run(raw).main).toBe(symbol + ' rad');
  expect(run(symbol, 'rad').main).toBe(
    String(Number(raw.replace('−', '-'))).replace('-', '−') + ' °',
  );
});
it.each([
  ['30', '1/12'],
  ['45', '1/8'],
  ['90', '1/4'],
  ['180', '1/2'],
  ['270', '3/4'],
])('draws %s independently of precision', (raw, part) => {
  expect(run(raw, 'deg', 0)).toMatchObject({
    part,
    remainder: Number(raw),
    turns: 0n,
  });
});
it('separates turns from the signed remainder', () => {
  expect(run('−450')).toMatchObject({
    turns: -1n,
    remainder: -90,
    key: '-450',
  });
  expect(run('5π/2', 'rad')).toMatchObject({
    turns: 1n,
    remainder: 90,
    key: '450',
  });
  expect(run('720')).toMatchObject({ turns: 2n, remainder: 0 });
  expect(run('-0')).toMatchObject({
    turns: 0n,
    remainder: 0,
    detail: 'Decimal: 0 rad',
  });
});
it('preserves the source when swapping a rounded or recurring angle', () => {
  for (const raw of ['π/7', '1.570796', '1.5707963267948966']) {
    const input = { ...initialEntry('angle'), mode: 'rad', raw };
    const result = angle(input);
    const back = angle({ ...input, ...result.swap, places: 10 }, input);
    if (raw === 'π/7') expect(back.main).toBe('π/7 rad');
    else {
      expect(back.pi).toBeUndefined();
      expect(result.key).toBeUndefined();
      expect(back.main).toBe(String(Number(Number(raw).toFixed(10))) + ' rad');
    }
  }
  expect(run('−pi/4', 'rad').main).toBe('−45 °');
  expect(run('pi/2', 'rad').steps.at(-1)?.[1]).toContain('= 90°');
  expect(run('π/7', 'rad').steps.at(-1)?.[1]).toContain('≈ 25.714286°');
  expect(run('1', 'rad', 10).main).toBe('57.2957795131 °');
  expect(run('-.0001', 'rad', 0).main).toBe('0 °');
  for (const raw of ['pi/0', 'π/', 'bad', '', '-', 'π/0.0'])
    expect(() => run(raw, 'rad')).toThrow();
});
