import { fmt } from './convert';
import { fraction, positive, type Entry, type Reading } from './measure';
import { cmPerInch } from './height';
export const lengths: Record<string, number> = {
  in: 1,
  ft: 12,
  yd: 36,
  mm: 1 / (10 * cmPerInch),
  cm: 1 / cmPerInch,
  m: 100 / cmPerInch,
};
export const formulas: Record<string, string> = {
  rectangle: 'Area = length × width',
  circle: 'Area = π × (diameter ÷ 2)²',
  triangle: 'Area = base × perpendicular height ÷ 2',
};
export function squareInches(shape: string, a: number, b: number) {
  return shape === 'circle'
    ? Math.PI * (a / 2) ** 2
    : (a * b) / (shape === 'triangle' ? 2 : 1);
}
export function areas(n: number) {
  return [
    fmt(n) + ' in²',
    fmt(n * cmPerInch ** 2) + ' cm²',
    fmt(n / 144, 5) + ' ft²',
    fmt(n * (cmPerInch / 100) ** 2, 6) + ' m²',
  ];
}
export function area({
  mode,
  raw,
  extra,
  quantity,
  unit,
  second,
}: Entry): Reading {
  const count = positive(quantity);
  if (!Number.isSafeInteger(count))
    throw Error('Enter a whole number of pieces.');
  const a = positive(raw) * lengths[unit];
  const b = mode === 'circle' ? 0 : positive(extra) * lengths[second];
  const n = squareInches(mode, a, b);
  const [main, ...total] = areas(n * count);
  return {
    main,
    detail:
      'Total: ' + total.join(' · ') + '\nPer piece: ' + areas(n).join(' · '),
    key:
      mode === 'rectangle' && unit === 'in' && second === 'in'
        ? a + ' × ' + b
        : undefined,
  };
}
export const areaTable = {
  headers: ['Length × width (in)', 'Area (in²)', 'Area (ft²)'],
  rows: [
    [3, 4],
    [6, 6],
    [8, 10],
    [10, 12],
    [12, 12],
    [24, 12],
    [24, 36],
  ].map(([a, b]) => {
    const n = squareInches('rectangle', a, b);
    return [
      a + ' × ' + b,
      String(n),
      n % 36 === 0 ? fmt(n / 144) : fraction(BigInt(n), 144n),
    ];
  }),
};
