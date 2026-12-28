import { exact, type Exact } from './exact';
import { kgPerLb } from './convert';
import type { BatchId } from '../batch9Tools';

export type Converter = Exclude<BatchId, 'sqm'>;
export const yard = exact('0.9144');
export const foot = yard.over(3);
export const masses = [
  exact(1000),
  exact(kgPerLb).times(2240),
  exact(kgPerLb).times(2000),
];
export const names = ['metric tonne', 'UK long ton', 'US short ton'];
export function amount(raw: string) {
  const s = raw.trim();
  const parts = /^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(s);
  if (parts) return exact(parts[1] || 0).plus(exact(parts[2]).over(parts[3]));
  const index = '⅛¼⅓⅜½⅝⅔¾⅞'.indexOf(s.slice(-1));
  if (s && index >= 0) {
    const [n, d] = [
      [1, 8],
      [1, 4],
      [1, 3],
      [3, 8],
      [1, 2],
      [5, 8],
      [2, 3],
      [3, 4],
      [7, 8],
    ][index];
    return exact(s.slice(0, -1).trim() || 0).plus(exact(n).over(d));
  }
  return exact(s);
}
export function convert(
  id: Converter,
  n: Exact,
  reverse: boolean,
  type: number,
) {
  if (id === 'yards') return reverse ? n.times(yard) : n.over(yard);
  if (id === 'tons')
    return reverse ? n.over(masses[type]) : n.times(masses[type]);
  return reverse
    ? n.times(masses[type]).over(1000)
    : n.times(1000).over(masses[type]);
}
export const plural = (name: string, n: Exact) =>
  name + (n.n === n.d ? '' : 's');
export function presets(id: Converter, reverse: boolean) {
  if (id === 'yards')
    return reverse ? [1, 5, 10, 50, 100, 1760] : [1, 5, 10, 50, 80, 100];
  return reverse && id === 'tons'
    ? [100, 500, 1000, 5000, 10000, 100000]
    : [1, 5, 10, 25, 50, 100];
}
export function chart(
  id: Converter,
  reverse = false,
  type = 1,
  places = id === 'tons' ? 2 : 4,
) {
  const length = id === 'yards',
    kg = id === 'tons';
  const title = length
    ? reverse
      ? 'Yards to metres'
      : 'Metres to yards'
    : kg
      ? reverse
        ? 'Kilograms to tons'
        : 'Tons to kg'
      : reverse
        ? names[type] + 's to metric tonnes'
        : 'Metric tonnes to tons';
  const inputs = length
    ? [
        0.1,
        0.5,
        1,
        2,
        3,
        4,
        5,
        10,
        15,
        20,
        25,
        30,
        40,
        50,
        60,
        70,
        80,
        90,
        100,
        150,
        200,
        400,
        500,
        1000,
        ...(reverse ? [1760] : []),
      ]
    : [
        0.1, 0.25, 0.5, 1, 2, 2.5, 3, 5, 10, 15, 20, 25, 30, 40, 50, 75, 100,
        150, 200, 500, 1000,
      ].map((v) => (reverse && kg ? v * 1000 : v));
  const headers = length
    ? reverse
      ? ['Yards', 'Metres', 'Feet']
      : ['Metres', 'Yards', 'Feet']
    : kg
      ? reverse
        ? ['Kilograms', 'Metric tonnes', 'UK long tons', 'US short tons']
        : ['Tons', 'Metric (kg)', 'UK long (kg)', 'US short (kg)']
      : reverse
        ? [names[type] + 's', 'Metric tonnes']
        : ['Metric tonnes', 'UK long tons', 'US short tons'];
  const rows = inputs.map((v) => {
    const n = exact(v),
      out = (i: number) => convert(id, n, reverse, i);
    const values = length
      ? [out(0), (reverse ? n : out(0)).times(3)]
      : kg
        ? [out(0), out(1), out(2)]
        : reverse
          ? [out(type)]
          : [out(1), out(2)];
    return [n.show(), ...values.map((q) => q.show(places))];
  });
  return { title: title + ' conversion chart', headers, rows, inputs };
}
export function reading(
  id: Converter,
  n: Exact,
  reverse: boolean,
  type: number,
  p: number,
  generated = false,
) {
  const out = convert(id, n, reverse, type);
  const x = n.show(generated ? p : 10),
    y = out.show(p);
  const approx = (a: Exact) =>
    a.minus(a.show(p)).n || n.minus(x).n ? '≈' : '=';
  const kg = reverse ? n.times(masses[type]) : n.times(1000);
  let main = '',
    detail = '',
    heading = '',
    steps: string[] = [],
    more: string[] = [],
    second = '';
  if (id === 'yards') {
    const m = reverse ? out : n,
      yd = reverse ? n : out;
    main = y + (reverse ? ' m' : ' yd');
    detail =
      !reverse && n.n === n.d
        ? '1 metre is slightly longer than 1 yard.'
        : x + ' ' + plural(reverse ? 'yard' : 'metre', n);
    heading = reverse
      ? 'How we converted yards to metres'
      : 'How we converted metres to yards';
    steps = [
      'One yard is exactly 0.9144 metres.',
      reverse
        ? 'Multiply the distance in yards by 0.9144.'
        : 'To convert metres to yards, divide the distance by 0.9144.',
      x +
        (reverse ? ' × ' : ' ÷ ') +
        '0.9144 ' +
        approx(out) +
        ' ' +
        y +
        ' ' +
        plural(reverse ? 'metre' : 'yard', out),
    ];
    more = [
      yd.times(3).show(p) + ' ft',
      yd.times(36).show(p) + ' in',
      m.times(100).show(p) + ' cm',
    ];
    if (m.floor() >= 1000n)
      more.push(m.over(1000).show(p) + ' km', yd.over(1760).show(p) + ' miles');
  } else if (id === 'tons') {
    const factor = masses[type].full();
    main = y + ' ' + (reverse ? plural(names[type], out) : 'kg');
    detail = x + ' ' + (reverse ? 'kg' : plural(names[type], n));
    heading = reverse
      ? 'How we converted kilograms to tons'
      : 'How we converted tons to kilograms';
    steps = [
      type
        ? 'One ' +
          names[type] +
          ' contains ' +
          (type === 1 ? '2,240' : '2,000') +
          ' pounds, exactly ' +
          factor +
          ' kg.'
        : 'One metric tonne contains exactly 1,000 kilograms.',
      reverse
        ? 'Divide the weight in kilograms by ' + factor + '.'
        : 'Multiply the number of ' +
          (type ? 'tons' : 'tonnes') +
          ' by ' +
          factor +
          '.',
      x + (reverse ? ' ÷ ' : ' × ') + factor + ' ' + approx(out) + ' ' + main,
    ];
    more = masses.map(
      (_, i) => convert(id, n, reverse, i).show(p) + (reverse ? '' : ' kg'),
    );
  } else {
    main = reverse
      ? y + ' ' + plural(names[0], out)
      : convert(id, n, false, 1).show(p);
    second = reverse ? '' : convert(id, n, false, 2).show(p);
    detail = kg.show(2) + ' kg · ' + kg.over(kgPerLb).show(2) + ' lb';
    heading =
      'How we converted ' + x + ' ' + plural(names[reverse ? type : 0], n);
    steps = reverse
      ? [
          x +
            ' × ' +
            masses[type].full() +
            ' ' +
            (kg.minus(kg.show(10)).n ? '≈' : '=') +
            ' ' +
            kg.show(10) +
            ' kg',
          kg.show(10) + ' ÷ 1,000 ' + approx(out) + ' ' + main,
        ]
      : [
          'A metric tonne weighs 1,000 kg. Multiply by 1,000, then divide by the weight of one UK or US ton.',
          ...[1, 2].map((i) => {
            const t = convert(id, n, false, i);
            return (
              kg.show(10) +
              ' ÷ ' +
              masses[i].full() +
              ' ' +
              approx(t) +
              ' ' +
              t.show(p) +
              ' ' +
              plural(names[i], t)
            );
          }),
        ];
  }
  return { main, detail, second, heading, steps, more };
}
