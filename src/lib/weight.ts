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
    key: String(reverse ? lb : n),
    swap: reverse
      ? { mode: 'kg', raw: String(lb * kgPerLb) }
      : { mode: 'st', raw: st, extra: rest },
  };
}
export function weightRanges(mode: string) {
  const stone = mode === 'st';
  const limit = stone ? 32 : mode === 'kg' ? 200 : 449;
  const ranges = [];
  for (let start = 0; start <= limit; start += stone ? 1 : 10) {
    const first = stone ? start : Math.max(1, start);
    // Include 200 kg in the last band instead of offering a one-row chart.
    const last = stone ? start : start + 10 === limit ? limit : start + 9;
    const label = stone ? first + ' st' : first + '–' + last + ' ' + mode;
    ranges.push({ first, last, label });
    if (last === limit) break;
  }
  return ranges;
}

export function weightTable(mode: string, first: number, places = 2) {
  const range = weightRanges(mode).find(r => r.first === first)!;
  const stone = mode === 'st';
  const mixed = 'Stones and pounds (st lb)';
  const kilos = 'Kilograms (kg)';
  const count = stone ? lbPerStone : range.last - first + 1;
  return {
    headers: stone ? [mixed, kilos] : [mode === 'kg' ? kilos : 'Pounds (lb)', mixed],
    rows: Array.from({ length: count }, (_, i) => {
      if (stone) return [first + ' st ' + i + ' lb', decimal(pounds(first, i) * kgPerLb, places)];
      const n = first + i;
      return [String(n), mixedWeight(mode === 'kg' ? n / kgPerLb : n, places, true)];
    }),
  };
}
