export const densities = {
  Water: 1,
  Milk: 1.03,
  'Olive oil': 0.918,
  'Wheat flour': 0.521,
};
export const liquidDensities = {
  Water: densities.Water,
  Milk: densities.Milk,
  'Olive oil': densities['Olive oil'],
  Petrol: 0.7301,
  Diesel: 0.8359,
  Honey: 1.4198,
  'Vegetable oil': 0.927,
  'Sunflower oil': 0.9184,
};
export const volumes = { L: 1, 'UK pint': 0.56826125, 'UK gallon': 4.54609 };
export const ounces = { oz: 28.349523125, 'troy oz': 31.1034768 };
export const fluid = { 'UK fl oz': 28.4130625, 'US fl oz': 29.5735295625 };
export const lbPerStone = 14;
export const kgPerLb = 0.45359237;
export const kgPerStone = lbPerStone * kgPerLb;
export const absoluteZero = -459.67;
export const kelvinAtZeroC = 273.15;
export const fahrenheitRatio = { numerator: 5, denominator: 9 } as const;

export function parse(raw: string, fractions = false) {
  let s = raw.trim().replace('−', '-');
  if (fractions && /^(?:\d+\s*)?½$/.test(s)) {
    s = s.slice(0, -1).trimEnd() + ' 1/2';
    s = s.trim();
  }
  if (s.includes(',')) {
    if (!/^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d*)?$/.test(s)) {
      throw Error(
        'Use a decimal point (1.5) and commas only for thousands (1,000).',
      );
    }
    s = s.replaceAll(',', '');
  }
  const match = fractions && /^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(s);
  const n = match
    ? Number(match[1] || 0) + Number(match[2]) / Number(match[3])
    : /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)
      ? Number(s)
      : NaN;
  if (!Number.isFinite(n)) throw Error('Enter a valid number.');
  return n;
}
function check(n: number, min = 0) {
  if (!Number.isFinite(n)) throw Error('Try a smaller number.');
  if (n < min) throw Error('Enter a non-negative amount.');
  return n;
}
export function fmt(n: number, places = 2) {
  if (!Number.isFinite(n)) throw Error('Try a smaller number.');
  if (n === 0) return '0';
  const rounded = Intl.NumberFormat('en-GB', {
    maximumFractionDigits: places,
    useGrouping: false,
  }).format(n);
  return Number(rounded) === 0
    ? n.toLocaleString('en-GB', {
        maximumSignificantDigits: 4,
        useGrouping: false,
      })
    : rounded;
}
export function splitStone(lb: number) {
  const st = Math.floor(check(lb) / lbPerStone);
  const rest = lb % lbPerStone;
  return { st, rest };
}
export function mixed(lb: number, places = 2) {
  const { st, rest } = splitStone(lb);
  const rounded = Number(fmt(rest, places));
  return rounded === lbPerStone
    ? st + 1 + ' st 0 lb'
    : st + ' st ' + rounded + ' lb';
}
export const parsePounds = (raw: string) => parse(raw.trim() || '0');

export function carryNote(st: number, lb: number, total: number) {
  if (lb < lbPerStone) return '';
  return `${st} st ${lb} lb = ${mixed(total, 12)} · `;
}

export const pounds = (st: number, lb: number) =>
  check(check(st) * lbPerStone + check(lb));
export function scale(n: number, factor: number, reverse = false) {
  if (!Number.isFinite(factor) || factor <= 0)
    throw Error('Density must be positive.');
  return check(reverse ? check(n) / factor : check(n) * factor);
}
export const kg = (
  n: number,
  density: number,
  unit: keyof typeof volumes = 'L',
  reverse = false,
) => scale(n, volumes[unit] * density, reverse);
export const grams = (
  n: number,
  unit: keyof typeof ounces | keyof typeof fluid = 'oz',
  density?: number,
  reverse = false,
) =>
  scale(
    n,
    unit in fluid
      ? fluid[unit as keyof typeof fluid] * (density ?? 0)
      : ounces[unit as keyof typeof ounces],
    reverse,
  );
export const ml = (g: number, density: number, reverse = false) =>
  scale(g, density, !reverse);
export function temperature(n: number, reverse = false) {
  if (n < (reverse ? 0 : absoluteZero))
    throw Error(
      reverse ? 'Kelvin cannot be below 0 K.' : 'Absolute zero is −459.67 °F. Enter this value or higher.',
    );
  const { numerator, denominator } = fahrenheitRatio;
  const k = reverse ? n : ((n - absoluteZero) * numerator) / denominator;
  // The forward conversion of exactly 0 °F has a repeating decimal in K.
  // Recognise only that point, leaving genuinely small temperatures intact.
  const f = !reverse
    ? n
    : n === (-absoluteZero * numerator) / denominator
      ? 0
      : (n * denominator) / numerator + absoluteZero;
  return { k: check(k), f: check(f, absoluteZero), c: k - kelvinAtZeroC };
}
