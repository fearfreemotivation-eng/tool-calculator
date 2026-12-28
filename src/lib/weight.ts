import { carryNote, parse, pounds, kgPerLb, lbPerStone } from './convert';
import { decimal, parts, type Entry } from './measure';
import { exact, type Exact } from './exact';

// Both weight converters keep the original decimal ratio until the next edit.
function massNumber(raw: string) {
  const n = parse(raw);
  if (n < 0) throw Error('Enter a weight of zero or more.');
  return exact(raw.trim().replace(/^[+−-]/, ''));
}
export function massReading(
  mode: string,
  raw: string,
  extra: string,
  places: number,
  source?: Exact,
) {
  const mixed = mode === 'st' || mode === 'mixed';
  const input = massNumber(raw);
  if (mixed && input.n % input.d)
    throw Error(
      mode === 'st'
        ? 'Enter whole stones.'
        : 'Use whole stones. For 10.5 st, choose Decimal stone.',
    );
  const rest = mixed ? massNumber(extra.trim() || '0') : exact(0);
  const lb =
    source ??
    (mode === 'kg'
      ? input.over(kgPerLb)
      : mode === 'lb'
        ? input
        : input.times(lbPerStone).plus(rest));
  const kg = lb.times(kgPerLb);
  const stones = lb.over(lbPerStone);
  let whole = stones.floor();
  const remainder = lb.minus(whole * BigInt(lbPerStone));
  // Retain significant figures only when the entire measurement would read zero.
  const negligible =
    whole > 0n && 2n * remainder.n * 10n ** BigInt(places) < remainder.d;
  let left = negligible ? '0' : remainder.show(places, false);
  if (left === String(lbPerStone)) {
    whole++;
    left = '0';
  }
  const kilos = kg.show(places, false);
  const [integer, digits = ''] = kilos.split('.');
  const kgInput = places ? integer + '.' + digits.padEnd(places, '0') : kilos;
  const stone = String(whole);
  const detail =
    carryNote(
      Number(input.floor()),
      Number(rest.full(false)),
      Number(lb.n) / Number(lb.d),
    ) +
    lb.show(places, false) +
    ' lb total · ' +
    stones.show(places, false) +
    ' st';
  return {
    lb,
    kg,
    stone,
    left,
    kgInput,
    kilos: kilos + ' kg',
    mixed: stone + ' st ' + left + ' lb',
    detail,
  };
}
export function mixedWeight(lb: number, places = 2, fixed = false) {
  const [st, rest] = parts(lb, lbPerStone, places, fixed);
  return st + ' st ' + rest + ' lb';
}
export function weight({ mode, raw, extra, places }: Entry, source?: Exact) {
  const m = massReading(mode, raw, extra, places, source);
  const reverse = mode === 'st';
  const key = mode === 'kg' ? m.kg : m.lb;
  return {
    main: reverse ? m.kilos : m.mixed,
    detail: m.detail + (mode === 'lb' ? ' · ' + m.kilos : ''),
    key: key.full(false),
    mass: m.lb,
    swap: reverse
      ? { mode: 'kg', raw: m.kgInput }
      : { mode: 'st', raw: m.stone, extra: m.left },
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
  const range = weightRanges(mode).find((r) => r.first === first)!;
  const stone = mode === 'st';
  const mixed = 'Stones and pounds (st lb)';
  const kilos = 'Kilograms (kg)';
  const count = stone ? lbPerStone : range.last - first + 1;
  return {
    headers: stone
      ? [mixed, kilos]
      : [mode === 'kg' ? kilos : 'Pounds (lb)', mixed],
    rows: Array.from({ length: count }, (_, i) => {
      if (stone)
        return [
          first + ' st ' + i + ' lb',
          decimal(pounds(first, i) * kgPerLb, places),
        ];
      const n = first + i;
      return [
        String(n),
        mixedWeight(mode === 'kg' ? n / kgPerLb : n, places, true),
      ];
    }),
  };
}
