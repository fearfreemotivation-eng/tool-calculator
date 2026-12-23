import { parse } from './convert';
import { decimal, parts, positive, type Entry, type Reading } from './measure';
export const cmPerInch = 2.54;
export function feetInches(ft: number, inches: number) {
  if (!Number.isInteger(ft) || ft < 0)
    throw Error('Enter whole feet of zero or more.');
  if (inches < 0 || inches >= 12)
    throw Error('Enter inches from 0 to less than 12.');
  return ft * 12 + inches;
}
export const heightPair = (raw: string) =>
  /^\s*(\d+)\s*['′]\s*(\d+(?:\.\d+)?)\s*["″]\s*$/.exec(raw);
export function height({ mode, raw, extra }: Entry): Reading {
  const pair = heightPair(raw);
  const mixed = !!pair || mode === 'pair';
  const inches = pair
    ? feetInches(+pair[1], +pair[2])
    : mixed
      ? feetInches(parse(raw), parse(extra))
      : positive(raw) *
        { cm: 1 / cmPerInch, m: 100 / cmPerInch, ft: 12, in: 1 }[mode]!;
  if (!inches) throw Error('Height must be greater than zero.');
  const cm = inches * cmPerInch;
  const [ft, rest] = parts(inches, 12, 2);
  const imperial = ft + ' ft ' + rest + ' in';
  const metric = decimal(cm, 3) + ' cm';
  const [whole, remainder] = parts(inches, 12, 12);
  return {
    main: mixed ? metric : imperial,
    detail: [
      mixed ? imperial : metric,
      decimal(inches) + ' in',
      decimal(cm / 100, 5) + ' m',
      decimal(inches / 12, 4) + ' ft',
      'Nearest inch: ' + decimal(inches, 0) + ' in',
    ].join(' · '),
    key: mixed ? String(inches) : undefined,
    swap: mixed
      ? { mode: 'cm', raw: String(cm) }
      : { mode: 'pair', raw: whole, extra: remainder },
  };
}
export const heightTable = {
  headers: ['Height', 'Total inches', 'Centimetres'],
  rows: [60, 64, 66, 68, 70, 72, 74].map((n) => [
    Math.floor(n / 12) + ' ft ' + (n % 12) + ' in',
    String(n),
    decimal(n * cmPerInch, 2, true),
  ]),
};
