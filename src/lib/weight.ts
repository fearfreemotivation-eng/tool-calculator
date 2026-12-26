import { carryNote, parse, parsePounds, pounds, kgPerLb, lbPerStone } from './convert';
import { decimal, parts, type Entry, type Reading } from './measure';

export function mixedWeight(lb: number, places = 2, fixed = false) {
  const [st, rest] = parts(lb, lbPerStone, places, fixed);
  return st + ' st ' + rest + ' lb';
}
export function weight({ mode, raw, extra, places }: Entry): Reading {
  const n = parse(raw);
  if (n < 0) throw Error('Enter a weight of zero or more.');
  const reverse = mode === 'st';
  const remaining = reverse ? parsePounds(extra) : 0;
  if (reverse && !Number.isInteger(n))
    throw Error('Enter whole stones.');
  const lb = reverse ? pounds(n, remaining) : mode === 'kg' ? n / kgPerLb : n;
  const kilos = decimal(lb * kgPerLb, places) + ' kg';
  const stone = mixedWeight(lb, places);
  const totals =
    decimal(lb, places) +
    ' lb total · ' +
    decimal(lb / lbPerStone, places) +
    ' st';
  const [st, rest] = parts(lb, lbPerStone, 12);
  return {
    main: reverse ? kilos : stone,
    detail: carryNote(n, remaining, lb) + totals + (mode === 'lb' ? ' · ' + kilos : ''),
    key: mode === 'kg' ? String(n) : undefined,
    swap: reverse
      ? { mode: 'kg', raw: String(lb * kgPerLb) }
      : { mode: 'st', raw: st, extra: rest },
  };
}
export const weightTable = {
  headers: ['Kilograms (kg)', 'Stones and pounds (st lb)'],
  rows: [60, 65, 70, 75, 80, 90, 100].map((n) => [
    String(n),
    mixedWeight(n / kgPerLb, 2, true),
  ]),
};
