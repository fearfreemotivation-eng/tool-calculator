import { fmt, parse } from './convert';
import { fraction, positive, type Entry } from './measure';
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
const foot = lengths.ft ** 2;
const metreFactor = (cmPerInch / 100) ** 2;
export function display(n: number, places = 2) {
  const [integer, part] = fmt(n, places).split('.');
  return integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (part ? '.' + part : '');
}

function dimension(raw: string, unit: string) {
  const value = positive(raw);
  return { value, unit, inches: value * lengths[unit] };
}

const sizes: Record<string, number[][]> = {
  rectangle: [[3, 4], [6, 6], [8, 10], [10, 12], [12, 12], [24, 12], [24, 36]],
  circle: [2, 4, 6, 8, 10, 12, 24].map(d => [d]),
  triangle: [[3, 4], [4, 3], [6, 4], [8, 6], [10, 8], [12, 6], [24, 12]],
};
export function shapeTable(mode: string) {
  const first = mode === 'rectangle' ? 'Length × width' :
    mode === 'circle' ? 'Diameter' : 'Base × perpendicular height';
  return {
    headers: [first + ' (in)', 'Area (in²)', 'Area (ft²)'],
    rows: sizes[mode].map(pair => {
      const n = squareInches(mode, pair[0], pair[1]);
      const ft = mode === 'rectangle' && n % 36 !== 0
        ? fraction(BigInt(n), BigInt(foot)) : display(n / foot, 5);
      return [pair.join(' × '), display(n), ft];
    }),
  };
}
export const areaTable = shapeTable('rectangle');

export function area({
  mode,
  raw,
  extra,
  quantity,
  unit,
  second,
}: Entry) {
  const count = positive(quantity);
  if (!Number.isSafeInteger(count))
    throw Error('Enter a whole number of pieces.');
  const dimensions = [dimension(raw, unit)];
  if (mode !== 'circle') dimensions.push(dimension(extra, second));
  const piece = squareInches(mode, dimensions[0].inches, dimensions[1]?.inches ?? 0);
  const total = piece * count;
  const feet = total / foot;
  const cm = total * cmPerInch ** 2;
  const metres = total * metreFactor;
  if (![piece, total, feet, cm, metres].every(n => Number.isFinite(n) && n > 0))
    throw Error('These measurements are too large or too small to calculate the area.');
  // Allow only the floating-point noise introduced by converting units.
  const match = sizes[mode].find(pair => dimensions.every(({ inches, unit }, i) =>
    inches === pair[i] || (unit !== 'in' && Math.abs(inches - pair[i]) <= Number.EPSILON * pair[i])));
  return {
    mode, dimensions, count, piece, total, feet, cm, metres,
    main: display(total) + ' in²',
    secondary: count > 1 ? display(piece) + ' in² per piece × ' + display(count) : '',
    detail: display(feet, 5) + ' ft² · ' + display(cm) + ' cm²',
    more: display(metres, 6) + ' m²',
    key: match?.join(' × '),
  };
}
export type AreaResult = ReturnType<typeof area>;

function rounded(n: number, places = 2) {
  return Number(fmt(n, places)) !== n;
}
const sign = (approx: boolean) => approx ? ' ≈ ' : ' = ';

export function working(r: AreaResult) {
  const steps: [string, string][] = [];
  const conversions = r.dimensions.filter(d => d.unit !== 'in').map(d =>
    display(d.value, 8) + ' ' + d.unit + sign(rounded(d.inches, 6) || rounded(d.value, 8)) +
    display(d.inches, 6) + ' in');
  if (conversions.length) steps.push(['Convert the measurements to inches', conversions.join('\n')]);
  const [a, b] = r.dimensions.map(d => d.inches);
  const circle = r.mode === 'circle';
  if (circle) steps.push(['Halve the diameter to find the radius',
    display(a, 6) + ' ÷ 2' + sign(rounded(a, 6) || rounded(a / 2, 6)) + display(a / 2, 6) + ' in']);
  const expression = circle ? 'π × ' + display(a / 2, 6) + '²'
    : display(a, 6) + ' × ' + display(b, 6) + (r.mode === 'triangle' ? ' ÷ 2' : '');
  const approx = circle || r.dimensions.some(d => rounded(d.inches, 6)) || rounded(r.piece);
  const piece = display(r.piece, r.count > 1 ? 6 : 2);
  steps.push(['Calculate the area of one piece', expression + sign(approx) + piece + ' in²']);
  if (r.count > 1) steps.push(['Multiply by the quantity',
    piece + ' × ' + display(r.count) + sign(approx || rounded(r.total)) + r.main]);
  steps.push(['Convert to square feet', display(r.total) + ' ÷ ' + foot +
    sign(rounded(r.total) || rounded(r.feet, 5)) + display(r.feet, 5) + ' ft²']);
  return steps;
}

export function materialCost(r: AreaResult, raw: string, basis: string) {
  if (!raw.trim()) return;
  const price = parse(raw);
  if (price < 0) throw Error('Enter a price of £0 or more.');
  const amount = basis === 'ft²' ? r.feet : basis === 'm²' ? r.metres : r.total;
  const cost = amount * price;
  if (!Number.isFinite(cost)) throw Error('Try a smaller price or area.');
  const estimate = cost.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' });
  const rate = rounded(price) ? price.toLocaleString('en-GB', { maximumSignificantDigits: 17 })
    : price.toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(price) ? 0 : 2 });
  return {
    cost, estimate,
    calculation: display(amount, 8) + ' ' + basis + ' × £' + rate +
      sign(rounded(amount, 8) || rounded(cost)) + estimate,
  };
}
