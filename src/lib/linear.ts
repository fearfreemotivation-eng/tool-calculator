import { exact, type Exact } from './exact';
import { nist } from './guides';
import type { ToolForm, Values } from './toolForm';
export const scales: Record<string, string> = {
  ft: '0.3048',
  m: '1',
  mm: '0.001',
  yd: '0.9144',
};
const feet = (n: number) => exact(n).times(scales.ft);
type Group = { length: Exact; count: bigint };
function group(length: Exact, quantity: string): Group {
  const q = exact(quantity);
  if (!q.n || q.n % q.d) throw Error('Use a whole quantity of at least one.');
  return { length, count: q.floor() };
}
// Pack longest cuts first. Count identical offcuts in groups, even for large quantities.
export function cutBoards(groups: Group[], stock: Exact) {
  const bins: Group[] = [];
  let boards = 0n;
  for (const { length, count } of [...groups].sort((a, b) => {
    const delta = a.length.minus(b.length).n;
    return delta === 0n ? 0 : delta > 0n ? -1 : 1;
  })) {
    if (!length.n) continue;
    if (length.minus(stock).n > 0n) return null;
    let left = count;
    for (const bin of [...bins]) {
      const fit = bin.length.over(length).floor();
      if (!fit || !bin.count) continue;
      const full = left / fit < bin.count ? left / fit : bin.count;
      if (full) {
        bins.push({ length: bin.length.minus(length.times(fit)), count: full });
        bin.count -= full;
        left -= full * fit;
      }
      if (left && bin.count) {
        bins.push({ length: bin.length.minus(length.times(left)), count: 1n });
        bin.count--;
        left = 0n;
      }
      if (!left) break;
    }
    if (!left) continue;
    const fit = stock.over(length).floor();
    boards += (left + fit - 1n) / fit;
    if (left / fit)
      bins.push({ length: stock.minus(length.times(fit)), count: left / fit });
    if (left % fit)
      bins.push({ length: stock.minus(length.times(left % fit)), count: 1n });
  }
  return boards;
}
export function estimate(v: Values) {
  const first = exact(v.amount).plus(exact(v.inches).over(12)).times(scales.ft);
  const runs = [group(first, v.quantity)];
  let openings = exact(0);
  for (const key of Object.keys(v).filter((key) =>
    /^(run|opening)\d+$/.test(key),
  )) {
    const piece = group(
      exact(v[key]).times(scales[v[key + 'Unit']]),
      v[key + 'Qty'],
    );
    if (key.startsWith('run')) runs.push(piece);
    else openings = openings.plus(piece.length.times(piece.count));
  }
  const net = runs
    .reduce((total, g) => total.plus(g.length.times(g.count)), exact(0))
    .minus(openings);
  if (net.n < 0n) throw Error('Openings cannot exceed the total run length.');
  const waste = exact(v.waste === 'custom' ? v.extraWaste : v.waste);
  const order = net.times(waste.plus(100)).over(100);
  const stock =
    v.stock === 'custom'
      ? exact(v.customStock).times(scales[v.stockUnit])
      : v.stock === '8ft'
        ? feet(8)
        : exact(v.stock);
  if (!stock.n) throw Error('Enter a stock length above zero.');
  const minimum = order.over(stock).ceil();
  let boards: bigint | null = minimum,
    warning = '';
  if (v.joints === 'no' && net.n) {
    if (openings.n) {
      boards = null;
      warning =
        'For a no-joints count, enter the separate lengths on each side of each opening and remove the opening rows.';
    } else {
      const cuts = cutBoards(runs, stock);
      if (cuts === null) {
        boards = null;
        warning =
          'A run is longer than the stock. Choose longer boards or allow joints.';
      } else if (cuts > minimum) boards = cuts;
    }
  }
  const price = v.price?.trim() ? exact(v.price) : null;
  const units =
    v.basis === 'board' ? (boards === null ? null : exact(boards)) : order;
  const cost = price && units ? units.times(price) : null;
  return { net, order, minimum, boards, warning, cost };
}
const defaults = {
  amount: '10',
  inches: '0',
  quantity: '1',
  stock: '2.4',
  waste: '0',
};
const room = estimate({
  ...defaults,
  amount: '0',
  run1: '4',
  run1Unit: 'm',
  run1Qty: '2',
  run2: '3',
  run2Unit: 'm',
  run2Qty: '2',
  opening1: '0.8',
  opening1Unit: 'm',
  opening1Qty: '1',
  waste: '10',
});
const wallEnd = exact(4).minus(defaults.stock);
const offcut = exact(defaults.stock).minus(wallEnd);
const ten = estimate({ ...defaults, waste: '10' });
const three = estimate({
  ...defaults,
  amount: '5',
  quantity: '3',
  stock: '8ft',
  joints: 'no',
});
export const linear: ToolForm = {
  rows: [
    [
      { id: 'amount', label: 'Feet (ft)', value: '10' },
      { id: 'inches', label: 'Inches (in)', value: '0' },
      { id: 'quantity', label: 'Quantity', kind: 'numeric', value: '1' },
    ],
  ],
  helper: 'Enter one length and how many times it occurs.',
  calculate: (values) => {
    const { net, order, minimum, boards, warning, cost } = estimate({
      ...defaults,
      ...values,
    });
    const ft = net.over(scales.ft);
    const [whole, fraction = ''] = cost?.show(2).split('.') ?? [];
    const price = cost ? whole + '.' + fraction.padEnd(2, '0') : '';
    return {
      main: ft.show(4) + ' ft',
      detail:
        net.show(6) +
        ' m net\nOrder · ' +
        order.over(scales.ft).show(4) +
        ' ft · ' +
        order.show(6) +
        ' m\nMinimum boards · ' +
        minimum.toLocaleString('en-GB') +
        (values.joints === 'no'
          ? '\n' +
            (warning ||
              'Without joints · ' +
                boards +
                (boards === 1n ? ' board' : ' boards') +
                ' (estimate)')
          : '') +
        (price ? '\nEstimated cost · £' + price : ''),
      key: ft.full(),
    };
  },
  table: {
    headers: ['Linear feet', 'Metres'],
    rows: [1, 3, 6, 8, 10, 12, 20, 50, 100].map((n) => [
      String(n),
      feet(n).full(),
    ]),
  },
  guide: {
    formula: 'Net length = sum of (length × quantity) − openings',
    sections: [
      [
        'Adding runs of trim',
        'Measure each run along the edge you want to cover. Multiply the net length by 1 plus the waste percentage divided by 100. Divide that order length by the stock length and round up to a whole board.',
      ],
      [
        'Linear feet in metres',
        'One foot along a straight edge is one linear foot. Each foot measures ' +
          feet(1).full() +
          ' m.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A straight fence',
            'A 10 ft run measures ' +
              ten.net.over(scales.ft).full() +
              ' linear feet. With 10% waste, order ' +
              ten.order.over(scales.ft).full() +
              ' ft.',
          ],
          [
            'Skirting a 4 m by 3 m room',
            'Two walls of each length total 14 m. Subtract a 0.8 m doorway for ' +
              room.net.full() +
              ' m of skirting. With 10% waste, order ' +
              room.order.full() +
              ' m, at least ' +
              room.minimum +
              ' boards of 2.4 m. Where joints are fine, finish a 4 m wall with a ' +
              wallEnd.full() +
              ' m cut after the first board. The ' +
              offcut.full() +
              ' m offcut can start the next wall.',
          ],
          [
            'Three separate 5 ft lengths',
            'Without joints you need ' +
              three.boards +
              ' boards of 8 ft. Each leaves a 3 ft offcut, too short for another piece.',
          ],
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Counting width',
            'Measure along the run. A wider strip covers the same length.',
          ],
          [
            'Assuming every offcut fits',
            'The length-based count is a minimum, not a cutting plan. With no joints, the estimate fits the longest pieces first and reuses offcuts. Allow for the width of each saw cut.',
          ],
        ],
      },
    ],
    faq: [
      [
        'What is a linear foot?',
        `A linear foot is 12 inches of length, regardless of width. For example, 10 linear feet is 120 inches or ${feet(10).full()} metres, whether you’re measuring narrow trim or a wide board.`,
      ],
      [
        'How do I calculate linear feet?',
        'Measure each length in inches, add the measurements and divide by 12. For skirting, subtract each doorway once if you measured the full wall. Leave the gaps out if you measured each piece separately.',
      ],
      [
        'How do I measure linear feet for cabinets?',
        `Measure along the wall where each run of cabinets will sit. Leave out gaps for appliances and count each corner once. Add the lengths in inches and divide by 12 to get linear feet. Keep separate totals for wall and base cabinets.`,
      ],
      [
        'How do I convert square feet to linear feet?',
        'Divide the area in square feet by the usable width of each strip in feet. If the strips overlap, use the exposed width. You need the width to convert area to length.',
      ],
      [
        'How many boards do I need for a given length?',
        'For a continuous run that can include joins, divide the total length by the board length and round up. If you need unbroken pieces, check how many cuts fit on each board before ordering.',
      ],
    ],
    sources: [
      nist,
      [
        'NIST · SI units of length',
        'https://www.nist.gov/pml/owm/si-units-length',
      ],
    ],
  },
};
