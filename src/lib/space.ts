import { exact, type Exact } from './exact';
import { yard, foot, amount } from './unitMath';
export const factors: Record<string, Exact> = {
  m: exact(1),
  cm: exact('.01'),
  mm: exact('.001'),
  ft: foot,
  in: foot.over(12),
  yd: yard,
  compound: foot,
};
export const shapes = ['Rectangle', 'Square', 'Circle', 'Triangle'];
export const dimensions = [
  ['Length', 'Width'],
  ['Side length'],
  ['Diameter'],
  ['Base', 'Perpendicular height'],
];
export const examples = [
  [2, 2],
  [3, 3],
  [4, 3],
  [5, 4],
  [6, 4],
  [10, 5],
];
const sizes = [
  [1, 1],
  [2, 2],
  [3, 2],
  [3, 3],
  [4, 3],
  [4, 4],
  [5, 3],
  [5, 4],
  [5, 5],
  [6, 4],
  [6, 5],
  [8, 5],
  [10, 5],
  [10, 10],
];
export const ft2 = foot.times(foot);
export const areaTitle = 'Square metres area chart';
export function metres(raw: string, unit: string, inches = '') {
  const length = amount(
    raw || (unit === 'compound' && inches ? '0' : ''),
  ).times(factors[unit]);
  return unit === 'compound'
    ? length.plus(amount(inches || '0').times(factors.in))
    : length;
}
export function surface(shape: number, a: Exact, b: Exact, radius = false) {
  if (shape === 1) return a.times(a);
  if (shape === 2) {
    const r = radius ? a : a.over(2);
    return r
      .times(r)
      .times('3.14159265358979323846264338327950288419716939937510');
  }
  return a.times(b).over(shape === 3 ? 2 : 1);
}
export function areaChart(shape = 0, radius = false) {
  const pair = shape === 0 || shape === 3;
  const inputs = pair
    ? sizes
    : [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10, 15].map((n) => [n, 0]);
  return {
    title: areaTitle,
    inputs,
    headers: [
      pair
        ? shape
          ? 'Base × Height'
          : 'Length × Width'
        : radius
          ? 'Radius'
          : dimensions[shape][0],
      'Square metres',
      'Square feet',
    ],
    rows: inputs.map(([a, b]) => {
      const value = surface(shape, exact(a), exact(b), radius);
      return [
        (pair ? a + ' × ' + b : a) + ' m',
        value.show(4),
        value.over(ft2).show(2),
      ];
    }),
  };
}
export function totalArea(items: { area: Exact; minus: boolean }[]) {
  const net = items.reduce(
    (n, item) => (item.minus ? n.minus(item.area) : n.plus(item.area)),
    exact(0),
  );
  if (net.n < 0n) throw Error('The excluded area exceeds the included area.');
  return net;
}
export function estimate(net: Exact, extra: string, price: string) {
  const waste = net.times(exact(extra || 0)).over(100),
    purchase = net.plus(waste);
  const pence = price.trim()
    ? purchase.times(exact(price)).times(100).plus('.5').floor()
    : null;
  return {
    waste,
    purchase,
    cost:
      pence === null
        ? ''
        : '£' +
          (pence / 100n).toLocaleString('en-GB') +
          '.' +
          String(pence % 100n).padStart(2, '0'),
  };
}
