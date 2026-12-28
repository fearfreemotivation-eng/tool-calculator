import { cupAmounts, customary, metric, fraction } from './cups';
import { exact, Exact } from './exact';
import type { Values } from './toolForm';

export const mlPresets = [50, 80, 100, 125, 200, 240, 250];
export const cupPresets = ['¼', '⅓', '½', '¾', '1', '2'];
const volumes = [15, 30, 50, 60, 80, 100, 120, 125, 150, 200, 240, 250, 500];
const scoops = [
  [1, 8],
  [1, 4],
  [1, 3],
  [3, 8],
  [1, 2],
  [5, 8],
  [2, 3],
  [3, 4],
  [7, 8],
  [1, 1],
  [3, 2],
  [2, 1],
  [3, 1],
];
const sizes = [exact(metric), exact(240), customary];

export function cupSize(v: Values) {
  return v.basis === 'custom'
    ? exact(v.custom)
    : sizes[v.basis === 'us' ? 2 : v.basis === 'label' ? 1 : 0];
}

export function cupTable(reverse: boolean, custom?: Exact) {
  const unit = reverse ? 'ml' : 'cups';
  const headers = [
    reverse ? 'Cups' : 'Millilitres',
    ...['Metric', 'US label', 'US customary'].map((name) => name + ' ' + unit),
  ];
  if (custom) headers.push('Custom ' + unit);
  const amounts = reverse
    ? scoops.map(([n, d]) => exact(n).over(d))
    : volumes.map((n) => exact(n));
  const rows = amounts.map((n) => [
    fraction(n, true),
    ...sizes.map((size, i) =>
      reverse
        ? n.times(size).show(4)
        : i === 1
          ? fraction(n.over(size))
          : n.over(size).show(4),
    ),
  ]);
  if (custom)
    rows.forEach((row, i) =>
      row.push(
        (reverse ? amounts[i].times(custom) : amounts[i].over(custom)).show(4),
      ),
    );
  return { headers, rows };
}

function units(n: bigint, name: string) {
  return n.toLocaleString('en-GB') + ' ' + name + (n === 1n ? '' : 's');
}

export function spoons(ml: Exact, size: Exact) {
  if (!ml.n) return 'No spoons needed.';
  const whole = ml.minus(240).n > 0n ? ml.over(size).floor() : 0n;
  const left = ml.minus(size.times(whole));
  if (left.minus(240).n > 0n)
    return 'Use a measuring jug for ' + ml.show(2) + ' ml.';
  const count = left.over(5).plus('.5').floor();
  const parts = [];
  if (whole) parts.push(units(whole, 'full cup'));
  if (count >= 3n) parts.push(units(count / 3n, 'tablespoon'));
  if (count % 3n) parts.push(units(count % 3n, 'teaspoon'));
  if (!parts.length)
    return (
      'Less than a teaspoon. Measure ' +
      ml.show(3) +
      ' ml with a marked syringe.'
    );
  const diff = left.minus(count * 5n);
  if (!diff.n) return parts.join(' + ');
  return (
    'Approximately ' +
    parts.join(' + ') +
    '. ' +
    (diff.n > 0n
      ? 'Add ' + diff.show(2)
      : 'Remove ' +
        exact(count * 5n)
          .minus(left)
          .show(2)) +
    ' ml.'
  );
}

export function mlReading(v: Values, previous?: Values) {
  const size = cupSize(v);
  const reverse = v.direction === 'reverse';
  const original = previous && cupAmounts(previous, cupSize(previous), 'ml');
  const source = original && (reverse ? original.cups : original.quantity);
  const result = cupAmounts(v, size, 'ml', source);
  const { cups, quantity, closest, delta } = result;
  const over = delta.n > 0n;
  const diff = over ? delta : quantity.minus(closest.times(size));
  const measure =
    fraction(closest, true) + (closest.n <= closest.d ? ' cup' : ' cups');
  let detail = '';
  // Limit the suggestion to 10% of the requested amount and 1/20 cup.
  if (
    !reverse &&
    closest.n &&
    diff.times(10).minus(quantity).n <= 0n &&
    diff.times(20).minus(size).n <= 0n
  ) {
    if (!delta.n) detail = cups.n % cups.d ? 'Exactly ' + measure : '';
    else {
      const subject =
        measure === '1 cup'
          ? 'A full cup'
          : closest.n < closest.d
            ? 'A full ' + measure
            : measure;
      detail =
        (over ? 'Almost ' : 'Just over ') +
        measure +
        '\n' +
        subject +
        (closest.n <= closest.d ? ' holds' : ' hold') +
        ' about ' +
        diff.show(2) +
        ' ml ' +
        (over ? 'more.' : 'less.');
    }
  }
  const exactText = reverse
    ? quantity.full() + ' ml'
    : fraction(cups, true) + (cups.n > cups.d || !cups.n ? ' cups' : ' cup');
  const decimal = cups.show(+v.places, false);
  const main = reverse
    ? quantity.show(+v.places) + ' ml'
    : decimal + (decimal === '1' ? ' cup' : ' cups');
  const next = reverse ? quantity : cups;
  const glyph = fraction(next, true);
  const generated =
    !reverse && !glyph.includes('⁄') ? glyph : next.show(+v.places, false);
  return {
    ...result,
    main,
    swap: {
      amount: reverse ? quantity.show(20, false) : cups.full(false),
      direction: reverse ? 'forward' : 'reverse',
    },
    detail,
    size,
    exactText,
    generated,
    spoonText: spoons(quantity, size),
    key: reverse ? fraction(cups, true) : quantity.full(false),
  };
}
