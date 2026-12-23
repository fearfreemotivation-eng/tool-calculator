import { parse } from './convert';

export interface Entry {
  mode: string;
  raw: string;
  extra: string;
  places: number;
  unit: string;
  second: string;
  quantity: string;
}
export interface Reading {
  main: string;
  detail: string;
  key?: string;
  swap?: Partial<Entry>;
}
export function decimal(n: number, places = 2, fixed = false) {
  if (!Number.isFinite(n)) throw Error('Try a smaller number.');
  const value = n.toLocaleString('en-GB', {
    useGrouping: false,
    maximumFractionDigits: places,
    minimumFractionDigits: fixed ? places : 0,
  });
  return Number(value) === 0 && !fixed ? '0' : value.replace('-', '−');
}
export function parts(n: number, base: number, places: number, fixed = false) {
  const whole = Math.floor(n / base);
  const remainder = decimal(n % base, places, fixed);
  return Number(remainder) === base
    ? [String(whole + 1), decimal(0, places, fixed)]
    : [String(whole), remainder];
}
export function positive(raw: string) {
  const n = parse(raw);
  if (n <= 0) throw Error('Enter a value greater than zero.');
  return n;
}
export function fraction(a: bigint, b: bigint, symbol = '') {
  if (!b) throw Error('The denominator cannot be zero.');
  if (!a) return '0';
  let x = a < 0n ? -a : a,
    y = b;
  while (y) [x, y] = [y, x % y];
  const top = a / x;
  return (
    (top < 0n ? '−' : '') +
    (symbol && (top === 1n || top === -1n)
      ? ''
      : String(top < 0n ? -top : top)) +
    symbol +
    (b === x ? '' : '/' + b / x)
  );
}
