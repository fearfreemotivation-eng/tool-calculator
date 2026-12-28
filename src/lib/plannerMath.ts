import { exact, Exact } from './exact';
import { mile, ukGallon, usGallon } from './mpg';
export const uk = exact(ukGallon),
  us = exact(usGallon),
  km = exact(mile);
export function read(
  value: string,
  label: string,
  positive = false,
  integer = false,
) {
  let x: Exact;
  try {
    if (value.length > 64) throw Error();
    x = exact(value);
  } catch {
    throw Error('Enter a valid ' + label + '.');
  }
  if (positive && !x.n) throw Error('Enter ' + label + ' above zero.');
  if (integer && x.n % x.d)
    throw Error('Use a whole number for ' + label + '.');
  return x;
}
export function money(x: Exact, compact = false) {
  const pennies = x.times(100).plus('.5').floor();
  return (
    '£' +
    (pennies / 100n).toLocaleString('en-GB') +
    (compact && pennies % 100n === 0n
      ? ''
      : '.' + String(pennies % 100n).padStart(2, '0'))
  );
}
export function payment(
  loan: Exact,
  rate: Exact,
  years: number,
  repay: boolean,
) {
  if (!Number.isInteger(years) || years < 1 || years > 100)
    throw Error('Enter a whole term from 1 to 100 years.');
  const monthly = rate.over(1200);
  if (!repay) return loan.times(monthly);
  if (!rate.n) return loan.over(years * 12);
  // Keep the annuity factor rational until penny rounding.
  const n = BigInt(years * 12),
    factor = (monthly.d + monthly.n) ** n;
  return loan
    .times(monthly)
    .times(factor)
    .over(factor - monthly.d ** n);
}
export function mortgage(
  price: Exact,
  rent: Exact,
  ltv: Exact,
  icr: Exact,
  stress: Exact,
  deposit?: Exact,
) {
  if (!price.n) throw Error('Enter a property price above zero.');
  if (
    !deposit &&
    (!ltv.n ||
      ltv.minus(100).n > 0n ||
      !icr.n ||
      !stress.n ||
      stress.minus(100).n > 0n)
  )
    throw Error(
      'Use a positive ICR and set LTV and stress rate above 0% and up to 100%.',
    );
  if (deposit && (deposit.n < 0n || deposit.minus(price).n > 0n))
    throw Error('Deposit must be between zero and the property price.');
  const annual = rent.times(12),
    byRent = deposit ? exact(0) : annual.times(10000).over(icr).over(stress),
    byValue = price.times(ltv).over(100);
  const diff = byRent.minus(byValue).n;
  const loan = deposit ? price.minus(deposit) : diff < 0n ? byRent : byValue;
  return {
    annual,
    byRent,
    byValue,
    loan,
    deposit: price.minus(loan),
    limit:
      diff === 0n
        ? 'Both limits match'
        : diff < 0n
          ? 'Limited by rent'
          : 'Limited by property value',
    yieldPct: annual.times(100).over(price),
    ltv: loan.times(100).over(price),
  };
}
export function portions(
  size: Exact,
  people: Exact,
  meals: Exact,
  extra: Exact,
) {
  const base = size.times(people).times(meals),
    added = size.times(extra).times(meals);
  return { base, added, total: base.plus(added) };
}
export function packs(total: Exact, size: Exact, price?: Exact) {
  const count = total.over(size).ceil(),
    bought = size.times(count);
  return {
    count,
    bought,
    left: bought.minus(total),
    cost: price?.times(count),
  };
}
export function quantity(x: Exact, unit: string) {
  if ((unit === 'g' || unit === 'ml') && x.minus(1000).n >= 0n)
    return quantity(x.over(1000), unit === 'g' ? 'kg' : 'litres');
  return (
    x.full() +
    ' ' +
    (x.minus(1).n === 0n && ['items', 'litres'].includes(unit)
      ? unit.slice(0, -1)
      : unit)
  );
}
export function trip(
  distance: Exact,
  fuel: Exact,
  dUnit = 'miles',
  fUnit = 'litres',
) {
  if (!fuel.n) throw Error('Enter fuel used above zero.');
  const miles = dUnit === 'km' ? distance.over(km) : distance,
    litres = fuel.times(
      fUnit === 'litres' ? 1 : fUnit === 'UK gallons' ? uk : us,
    );
  const mpl = miles.over(litres),
    kpl = mpl.times(km);
  return {
    miles,
    litres,
    mpl,
    kpl,
    uk: mpl.times(uk),
    us: mpl.times(us),
    per100: miles.n ? exact(100).over(kpl) : undefined,
  };
}
export function economy(value: Exact, reverse = false) {
  return trip(value, reverse ? us : uk);
}
export function combined(rows: ReturnType<typeof trip>[]) {
  return trip(
    rows.reduce((x, t) => x.plus(t.miles), exact(0)),
    rows.reduce((x, t) => x.plus(t.litres), exact(0)),
  );
}
export function fuelCost(t: ReturnType<typeof trip>, price: Exact) {
  const total = t.litres.times(price).over(100),
    perMile = t.miles.n ? total.times(100).over(t.miles) : undefined;
  return { total, perMile, perKm: perMile?.over(km) };
}
export const lengths: Record<string, string> = {
  mm: '0.001',
  cm: '0.01',
  m: '1',
  in: '0.0254',
  ft: '0.3048',
  yd: '0.9144',
};
export const numberOf = (x: Exact) => Number(x.n) / Number(x.d);
export function signed(raw: string, label: string) {
  const s = raw.trim();
  const x = read(s.replace(/^[-−]/, ''), label);
  return /^[-−]/.test(s) ? exact(0).minus(x) : x;
}
export function slopeValue(kind: string, value: string, denominator: string) {
  const x = signed(value, 'slope value');
  if (kind === 'ratio') return x.over(read(denominator, 'ratio run', true));
  if (kind === 'percent') return x.over(100);
  if (kind === 'degrees') {
    const angle = numberOf(x);
    if (Math.abs(angle) > 90)
      throw Error('Enter an angle between −90° and 90°.');
    if (Math.abs(angle) === 90) return angle > 0 ? 'up' : 'down';
    return Math.tan((angle * Math.PI) / 180);
  }
  return x;
}
export function solve(
  mode: string,
  rise: number,
  run: number,
  spec: ReturnType<typeof slopeValue> = 0,
) {
  if (run < 0) throw Error('Horizontal run cannot be negative.');
  if (mode !== 'slope') {
    const vertical = typeof spec === 'string';
    if (mode === 'rise') {
      if (vertical || !run)
        throw Error(
          vertical && !run
            ? 'A vertical line has no unique rise.'
            : 'This slope cannot have that run.',
        );
      rise = run * (typeof spec === 'number' ? spec : numberOf(spec as Exact));
    } else if (vertical) {
      if (!rise || rise > 0 !== (spec === 'up'))
        throw Error('Rise must match the vertical direction.');
      run = 0;
    } else {
      const m = typeof spec === 'number' ? spec : numberOf(spec);
      if (!m)
        throw Error(
          rise
            ? 'A flat line cannot have a non-zero rise.'
            : 'A flat line has no unique run.',
        );
      if (!rise || rise / m < 0)
        throw Error('Rise and slope must have the same non-zero direction.');
      run = rise / m;
    }
  }
  if (!rise && !run) throw Error('Rise and run cannot both be zero.');
  const radians = Math.atan2(rise, run);
  return {
    rise,
    run,
    m: run ? rise / run : undefined,
    radians,
    degrees: (radians * 180) / Math.PI,
    length: Math.hypot(rise, run),
  };
}
export function ratio(rise: Exact, run: Exact) {
  let a = rise.n * run.d,
    b = run.n * rise.d,
    x = a < 0n ? -a : a,
    y = b;
  while (y) [x, y] = [y, x % y];
  return x ? a / x + ' : ' + b / x : '';
}
export const slopes = [
  [1, 100],
  [1, 80],
  [1, 60],
  [1, 50],
  [1, 40],
  [1, 30],
  [1, 20],
  [1, 15],
  [1, 12],
  [1, 10],
  [1, 8],
  [1, 6],
  [1, 5],
  [1, 4],
  [1, 3],
  [1, 2],
  [3, 4],
  [1, 1],
  [2, 1],
  [3, 1],
];
export const groupSizes = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20];
export const mileages = [
  10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100,
];
export function fmt(x: number, d = 2) {
  if (!Number.isFinite(x)) throw Error('Use smaller measurements.');
  return x
    .toLocaleString(
      'en-GB',
      x && Math.abs(x) < 0.5 * 10 ** -d
        ? { maximumSignificantDigits: 5 }
        : { maximumFractionDigits: d },
    )
    .replace('-', '−');
}
