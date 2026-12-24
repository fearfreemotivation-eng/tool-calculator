import { exact, Exact } from './exact';
import type { Values } from './toolForm';
export const metric = 250;
// NIST: 8 US fl oz per cup, 128 per gallon, 231 cubic inches per gallon.
export const customary = exact(231)
  .times('2.54')
  .times('2.54')
  .times('2.54')
  .over(16);
export const cupSources = [
  [
    'NSW Health · Metric cup and spoon measures',
    'https://www.health.nsw.gov.au/heal/schools/Documents/oosh/EatSmartPlaySmart_Manual_ThirdEdition-V7.pdf#page=81',
  ],
  [
    'NIST Handbook 133 · Units of capacity and length',
    'https://nvlpubs.nist.gov/nistpubs/hb/2012/NIST.HB.133-2013.pdf#page=167',
  ],
];
const glyphs: Record<string, string> = {
  '1/8': '⅛',
  '1/4': '¼',
  '1/3': '⅓',
  '3/8': '⅜',
  '1/2': '½',
  '5/8': '⅝',
  '2/3': '⅔',
  '3/4': '¾',
  '7/8': '⅞',
};
export function fraction(n: Exact, mixed = false) {
  let a = n.n,
    b = n.d;
  while (b) [a, b] = [b, a % b];
  const whole = n.floor();
  if (n.d === a) return String(whole);
  const key = (n.n % n.d) / a + '/' + n.d / a;
  if ((!whole || mixed) && glyphs[key])
    return (whole ? String(whole) : '') + glyphs[key];
  return n.n / a + '⁄' + n.d / a;
}
function readCup(raw: string) {
  const value = raw.trim().replace('⁄', '/');
  const parts = /^(\d+)\s*\/\s*(\d+)$/.exec(value);
  if (parts) return exact(parts[1]).over(parts[2]);
  for (const [ratio, symbol] of Object.entries(glyphs))
    if (value.endsWith(symbol)) {
      const [a, b] = ratio.split('/');
      return exact(value.slice(0, -1) || 0).plus(exact(a).over(b));
    }
  return exact(value);
}
export function cupResult(v: Values, factor: Exact, unit: 'g' | 'ml') {
  if (!factor.n) throw Error('Enter a cup size above zero.');
  const reverse = v.direction === 'reverse';
  const input = reverse ? readCup(v.amount) : exact(v.amount);
  const cups = reverse ? input : input.over(factor);
  const quantity = reverse ? input.times(factor) : input;
  const d = Number(v.places ?? 4);
  const options = unit === 'g' ? [8] : [8, 3];
  const closest = options
    .map((base) => cups.times(base).plus('.5').floor())
    .map((n, i) => exact(n).over(options[i]))
    .reduce((a, b) => {
      const x = a.minus(cups),
        y = b.minus(cups);
      return x.n * x.n * y.d * y.d <= y.n * y.n * x.d * x.d ? a : b;
    });
  const delta = closest.times(factor).minus(quantity);
  const difference =
    delta.n === 0n
      ? '0 ' + unit + ' difference'
      : new Exact(delta.n < 0n ? -delta.n : delta.n, delta.d).show(2) +
        ' ' +
        unit +
        (delta.n > 0n ? ' over' : ' short');
  const practical =
    (delta.n ? '≈ ' : '') +
    fraction(closest, true) +
    (closest.n > 0n && closest.n <= closest.d ? ' cup' : ' cups') +
    ' · ' +
    difference;
  const displayed = cups.show(d, false);
  const result = reverse
    ? quantity.show(d) + ' ' + unit
    : displayed + (cups.n === cups.d ? ' cup' : ' cups');
  const exactLine =
    unit === 'ml'
      ? 'Exact · ' +
        fraction(cups) +
        ' cup' +
        (cups.n > cups.d ? 's' : '') +
        '\n'
      : '';
  return {
    main: result,
    detail: exactLine + practical,
    swap: {
      amount: reverse ? quantity.show(20, false) : cups.full(false),
      direction: reverse ? 'forward' : 'reverse',
    },
    key: reverse ? undefined : input.full(),
  };
}
