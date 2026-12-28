import { exact, type Exact } from './exact';
import { nist } from './guides';
import type { ToolForm, Values } from './toolForm';

export const scales: Record<string, string> = {
  ft: '0.3048',
  m: '1',
  cm: '0.01',
  mm: '0.001',
  yd: '0.9144',
};

export const linearUnitLabels: Record<string, string> = {
  ftin: 'Feet and inches',
  m: 'Metres',
  cm: 'Centimetres',
  mm: 'Millimetres',
  yd: 'Yards',
};

export const linearChartSizes = [1, 2, 3, 5, 6, 8, 10, 12, 15, 20, 25, 30, 50, 75, 100];

const feet = (n: number) => exact(n).times(scales.ft);
export type Group = { length: Exact; count: bigint };

function group(length: Exact, quantity: string): Group {
  const q = exact(quantity);
  if (!q.n || q.n % q.d) throw Error('Use a whole quantity of at least one.');
  return { length, count: q.floor() };
}

function cmpDesc(a: Group, b: Group) {
  const delta = a.length.minus(b.length).n;
  return delta === 0n ? 0 : delta > 0n ? -1 : 1;
}

export function boardMetrics(cuts: Exact[], stock: Exact, kerf: Exact) {
  if (!cuts.length) return { cutCount: 0n, kerfLoss: exact(0), leftover: stock };
  const sum = cuts.reduce((acc, c) => acc.plus(c), exact(0));
  const k = BigInt(cuts.length);
  if (cuts.length === 1) {
    const gap = stock.minus(sum);
    if (gap.n === 0n) return { cutCount: 0n, kerfLoss: exact(0), leftover: exact(0) };
    const loss = gap.minus(kerf).n >= 0n ? kerf : gap;
    return { cutCount: 1n, kerfLoss: loss, leftover: gap.minus(loss) };
  }
  const exactJoints = sum.plus(kerf.times(k - 1n));
  if (exactJoints.minus(stock).n === 0n) {
    return { cutCount: k - 1n, kerfLoss: kerf.times(k - 1n), leftover: exact(0) };
  }
  const gap = stock.minus(sum.plus(kerf.times(k - 1n)));
  const loss = gap.minus(kerf).n >= 0n ? kerf.times(k) : kerf.times(k - 1n).plus(gap);
  return { cutCount: k, kerfLoss: loss, leftover: stock.minus(sum).minus(loss) };
}

function canFit(existing: Exact[], next: Exact, stock: Exact, kerf: Exact) {
  const sum = existing.reduce((acc, c) => acc.plus(c), exact(0)).plus(next);
  const k = BigInt(existing.length + 1);
  if (k === 1n) return stock.minus(sum).n >= 0n;
  return stock.minus(sum.plus(kerf.times(k - 1n))).n >= 0n;
}

// Fast exact count for huge quantities (kerf = 0) keeping existing behaviour & tests fast.
export function cutBoards(groups: Group[], stock: Exact) {
  const bins: Group[] = [];
  let boards = 0n;
  for (const { length, count } of [...groups].sort(cmpDesc)) {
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

export interface BoardPattern {
  cuts: Exact[];
  count: bigint;
  cutCount: bigint;
  kerfLoss: Exact;
  leftover: Exact;
}

export interface CuttingPlan {
  stock: Exact;
  kerf: Exact;
  totalBoards: bigint;
  totalPurchased: Exact;
  totalUsed: Exact;
  totalKerfLoss: Exact;
  totalLeftover: Exact;
  patterns: BoardPattern[];
  truncated: boolean;
}

// Grouped first-fit-decreasing cutting plan supporting kerf and huge counts cleanly.
export function buildCuttingPlan(groups: Group[], stock: Exact, kerfMm = '0'): CuttingPlan | null {
  const kerf = exact(kerfMm).times(scales.mm);
  const sorted = [...groups].filter((g) => g.length.n > 0n).sort(cmpDesc);
  if (!sorted.length) {
    return {
      stock,
      kerf,
      totalBoards: 0n,
      totalPurchased: exact(0),
      totalUsed: exact(0),
      totalKerfLoss: exact(0),
      totalLeftover: exact(0),
      patterns: [],
      truncated: false,
    };
  }
  for (const g of sorted) {
    if (g.length.minus(stock).n > 0n) return null;
  }

  // Group identical board cut configurations so huge quantities stay bounded.
  const maxCuts = sorted.reduce((s, g) => s + g.count, 0n);
  if (maxCuts > 400n) {
    // Fast exact grouping for uniform-per-board fills
    if (kerf.n === 0n) {
      const boards = cutBoards(sorted, stock);
      if (boards === null) return null;
      const totalUsed = sorted.reduce((s, g) => s.plus(g.length.times(g.count)), exact(0));
      const totalPurchased = stock.times(boards);
      return {
        stock,
        kerf,
        totalBoards: boards,
        totalPurchased,
        totalUsed,
        totalKerfLoss: exact(0),
        totalLeftover: totalPurchased.minus(totalUsed),
        patterns: sorted.slice(0, 6).map((g) => {
          const perBoard = stock.over(g.length).floor();
          const fullBoards = g.count / perBoard;
          const cuts = Array.from({ length: Number(perBoard > 12n ? 12n : perBoard) }, () => g.length);
          const m = boardMetrics(cuts, stock, kerf);
          return { cuts, count: fullBoards || 1n, ...m };
        }),
        truncated: true,
      };
    }
    // With kerf on very large projects, fall back to a bounded 400-piece plan notice.
    const totalUsed = sorted.reduce((s, g) => s.plus(g.length.times(g.count)), exact(0));
    let estBoards = 0n;
    let estKerf = exact(0);
    for (const g of sorted) {
      const fit = g.length.minus(stock).n === 0n ? 1n : stock.plus(kerf).over(g.length.plus(kerf)).floor();
      const boardsForGroup = (g.count + fit - 1n) / fit;
      estBoards += boardsForGroup;
      const perFull = fit === 1n ? 0n : fit;
      estKerf = estKerf.plus(kerf.times(perFull * (boardsForGroup > 0n ? boardsForGroup - 1n : 0n)));
    }
    const purchased = stock.times(estBoards);
    return {
      stock,
      kerf,
      totalBoards: estBoards,
      totalPurchased: purchased,
      totalUsed,
      totalKerfLoss: estKerf,
      totalLeftover: purchased.minus(totalUsed).minus(estKerf).n >= 0n ? purchased.minus(totalUsed).minus(estKerf) : exact(0),
      patterns: [],
      truncated: true,
    };
  }

  const boards: Exact[][] = [];
  for (const { length, count } of sorted) {
    for (let i = 0n; i < count; i++) {
      let placed = false;
      for (const board of boards) {
        if (canFit(board, length, stock, kerf)) {
          board.push(length);
          placed = true;
          break;
        }
      }
      if (!placed) boards.push([length]);
    }
  }

  const map = new Map<string, BoardPattern>();
  let totalUsed = exact(0);
  let totalKerfLoss = exact(0);
  let totalLeftover = exact(0);
  for (const cuts of boards) {
    const key = cuts.map((c) => c.full(false)).join('|');
    const m = boardMetrics(cuts, stock, kerf);
    totalUsed = totalUsed.plus(cuts.reduce((s, c) => s.plus(c), exact(0)));
    totalKerfLoss = totalKerfLoss.plus(m.kerfLoss);
    totalLeftover = totalLeftover.plus(m.leftover);
    const existing = map.get(key);
    if (existing) existing.count++;
    else map.set(key, { cuts, count: 1n, ...m });
  }
  const totalBoards = BigInt(boards.length);
  return {
    stock,
    kerf,
    totalBoards,
    totalPurchased: stock.times(totalBoards),
    totalUsed,
    totalKerfLoss,
    totalLeftover,
    patterns: [...map.values()],
    truncated: false,
  };
}

export interface LinearEstimate {
  inputMode: 'individual' | 'room';
  perimeter: Exact | null;
  openings: Exact;
  net: Exact;
  wastePct: Exact;
  order: Exact;
  stock: Exact;
  kerf: Exact;
  minimum: bigint;
  boards: bigint | null;
  purchased: Exact | null;
  leftover: Exact | null;
  kerfLoss: Exact;
  warning: string;
  cost: Exact | null;
  plan: CuttingPlan | null;
  runs: Group[];
  roomDims: { length: Exact; width: Exact; unit: string; doorWidths: Exact[] } | null;
}

export function estimate(v: Values): LinearEstimate {
  const inputMode = v.mode === 'room' ? 'room' : 'individual';
  const wasteRaw = v.waste === 'custom' ? v.extraWaste : v.waste;
  const wastePct = exact(wasteRaw ?? '0');
  const kerfRaw = (v.kerf ?? '').trim();
  const kerf = kerfRaw ? exact(kerfRaw) : exact(0);

  const stock =
    v.stock === 'custom'
      ? exact(v.customStock).times(scales[v.stockUnit || 'm'])
      : v.stock === '8ft'
        ? feet(8)
        : exact(v.stock || '2.4');
  if (!stock.n) throw Error('Enter a length per board above zero.');

  let runs: Group[] = [];
  let openings = exact(0);
  let perimeter: Exact | null = null;
  let roomDims: LinearEstimate['roomDims'] = null;

  if (inputMode === 'room') {
    const unit = scales[v.roomUnit || 'm'] ? (v.roomUnit || 'm') : 'm';
    const rLen = exact(v.roomLength ?? '4').times(scales[unit]);
    const rWid = exact(v.roomWidth ?? '3').times(scales[unit]);
    if (!rLen.n || !rWid.n) throw Error('Enter room length and width above zero.');
    perimeter = rLen.plus(rWid).times(2);
    runs = [
      { length: rLen, count: 2n },
      { length: rWid, count: 2n },
    ];
    const doorWidths: Exact[] = [];
    const doorRaw = (v.roomOpening ?? '').trim();
    if (doorRaw) {
      const dLen = exact(doorRaw).times(scales[unit]);
      const dQty = group(dLen, (v.roomOpeningQty ?? '1').trim() || '1');
      openings = openings.plus(dQty.length.times(dQty.count));
      for (let i = 0n; i < (dQty.count > 10n ? 10n : dQty.count); i++) doorWidths.push(dQty.length);
    }
    for (const key of Object.keys(v).filter((k) => /^opening\d+$/.test(k))) {
      const piece = group(exact(v[key]).times(scales[v[key + 'Unit'] || unit]), v[key + 'Qty'] || '1');
      openings = openings.plus(piece.length.times(piece.count));
      for (let i = 0n; i < (piece.count > 10n ? 10n : piece.count); i++) doorWidths.push(piece.length);
    }
    roomDims = { length: rLen, width: rWid, unit, doorWidths };
  } else {
    const primaryUnit = v.unit || 'ftin';
    let first: Exact;
    if (primaryUnit === 'ftin') {
      first = exact(v.amount).plus(exact(v.inches || '0').over(12)).times(scales.ft);
    } else {
      first = exact(v.amount).times(scales[primaryUnit] ?? scales.ft);
    }
    runs = [group(first, v.quantity || '1')];
    for (const key of Object.keys(v).filter((k) => /^(run|opening)\d+$/.test(k))) {
      const u = v[key + 'Unit'] || 'ft';
      const len =
        u === 'ftin'
          ? exact(v[key]).plus(exact(v[key + 'In'] || '0').over(12)).times(scales.ft)
          : exact(v[key]).times(scales[u]);
      const piece = group(len, v[key + 'Qty']);
      if (key.startsWith('run')) runs.push(piece);
      else openings = openings.plus(piece.length.times(piece.count));
    }
  }

  const gross = runs.reduce((total, g) => total.plus(g.length.times(g.count)), exact(0));
  const net = gross.minus(openings);
  if (net.n < 0n) throw Error('Openings cannot exceed the total run length.');
  const order = net.times(wastePct.plus(100)).over(100);
  const minimum = order.over(stock).ceil();

  let boards: bigint | null = minimum;
  let warning = '';
  let plan: CuttingPlan | null = null;
  let kerfLoss = exact(0);

  if (v.joints === 'no' && net.n) {
    if (openings.n) {
      boards = null;
      warning =
        'For a no-joints count, enter the separate lengths on each side of each opening and remove the opening rows.';
    } else {
      plan = buildCuttingPlan(runs, stock, kerfRaw || '0');
      if (plan === null) {
        boards = null;
        warning = 'A required length is longer than the board. Choose longer boards or allow joined pieces.';
      } else {
        boards = plan.totalBoards;
        kerfLoss = plan.totalKerfLoss;
      }
    }
  }

  const purchased = boards === null ? null : stock.times(boards);
  const leftover =
    purchased === null
      ? null
      : v.joints === 'no' && plan
        ? plan.totalLeftover
        : purchased.minus(net).minus(kerfLoss).n >= 0n
          ? purchased.minus(net).minus(kerfLoss)
          : exact(0);

  const price = v.price?.trim() ? exact(v.price) : null;
  const units = v.basis === 'board' ? (boards === null ? null : exact(boards)) : order;
  const cost = price && units ? units.times(price) : null;

  return {
    inputMode,
    perimeter,
    openings,
    net,
    wastePct,
    order,
    stock,
    kerf,
    minimum,
    boards,
    purchased,
    leftover,
    kerfLoss,
    warning,
    cost,
    plan,
    runs,
    roomDims,
  };
}

export function formatFeet(metres: Exact, maxDecimals = 2) {
  return metres.over(scales.ft).show(maxDecimals) + ' ft';
}

export function formatMetres(metres: Exact, maxDecimals = 3) {
  return metres.show(maxDecimals) + ' m';
}

export function linearMoney(cost: Exact) {
  const [whole, fraction = ''] = cost.show(2).split('.');
  return '£' + whole + '.' + fraction.padEnd(2, '0');
}

const defaults: Values = {
  amount: '10',
  inches: '0',
  quantity: '1',
  unit: 'ftin',
  stock: '2.4',
  waste: '0',
  kerf: '0',
  joints: 'yes',
  basis: 'metre',
};

export function linearCalculation(e: LinearEstimate, v: Values): { title: string; steps: string[] }[] {
  const sections: { title: string; steps: string[] }[] = [];
  const gross = e.net.plus(e.openings);
  if (e.inputMode === 'room' && e.roomDims) {
    sections.push({
      title: 'Step 1 — Room perimeter',
      steps: [
        `Perimeter = 2 × (${formatMetres(e.roomDims.length)} + ${formatMetres(e.roomDims.width)}) = ${formatMetres(e.perimeter!)} (${formatFeet(e.perimeter!, 3)})`,
      ],
    });
  } else {
    sections.push({
      title: 'Step 1 — Add measured lengths',
      steps: e.runs
        .filter((g) => g.length.n > 0n)
        .map(
          (g) =>
            `${formatFeet(g.length, 4)} × ${g.count.toLocaleString('en-GB')} = ${formatFeet(g.length.times(g.count), 4)} (${formatMetres(g.length.times(g.count), 4)})`,
        )
        .concat(`Gross length = ${formatFeet(gross, 4)} (${formatMetres(gross, 4)})`),
    });
  }
  if (e.openings.n > 0n) {
    sections.push({
      title: 'Subtract gaps',
      steps: [
        `${formatMetres(gross, 4)} − ${formatMetres(e.openings, 4)} = ${formatMetres(e.net, 4)} (${formatFeet(e.net, 4)})`,
      ],
    });
  }
  if (e.wastePct.n > 0n) {
    sections.push({
      title: 'Apply extra material (%)',
      steps: [
        `${formatMetres(e.net, 4)} × (1 + ${e.wastePct.full()} ÷ 100) = ${formatMetres(e.order, 4)} (${formatFeet(e.order, 4)})`,
      ],
    });
  }
  const boardStep: string[] = [];
  if (v.joints === 'no') {
    if (e.warning) boardStep.push(e.warning);
    else if (e.boards !== null) {
      boardStep.push(
        `Whole pieces only (no joins) using ${formatMetres(e.stock, 4)} (${formatFeet(e.stock, 3)}) boards → ${e.boards.toLocaleString('en-GB')} ${e.boards === 1n ? 'board' : 'boards'}`,
      );
      if (e.kerf.n > 0n) boardStep.push(`Saw-cut allowance: ${e.kerf.full()} mm per cut (${formatMetres(e.kerfLoss, 4)} lost)`);
      if (e.leftover) boardStep.push(`Leftover material: ${formatFeet(e.leftover, 3)} (${formatMetres(e.leftover, 4)})`);
    }
  } else {
    boardStep.push(
      `Minimum by length: ${formatMetres(e.order, 4)} ÷ ${formatMetres(e.stock, 4)} → ${e.minimum.toLocaleString('en-GB')} ${e.minimum === 1n ? 'board' : 'boards'} (rounded up)`,
    );
  }
  sections.push({ title: 'Board estimate', steps: boardStep });
  if (e.cost !== null && v.price?.trim()) {
    const unitText = v.basis === 'board' ? `${e.boards} boards` : `${formatMetres(e.order, 4)}`;
    sections.push({
      title: 'Estimated cost',
      steps: [`${unitText} × £${exact(v.price).show(2)} = ${linearMoney(e.cost)}`],
    });
  }
  return sections;
}

export const linear: ToolForm = {
  rows: [
    [
      {
        id: 'mode',
        label: 'Input mode',
        kind: 'tabs',
        value: 'individual',
        options: { individual: 'Individual lengths', room: 'Rectangular room' },
      },
    ],
    [
      {
        id: 'unit',
        label: 'Unit',
        value: 'ftin',
        options: linearUnitLabels,
        when: { mode: 'individual' },
      },
    ],
    [
      { id: 'amount', label: 'Feet (ft)', value: '10', when: { mode: 'individual' } },
      { id: 'inches', label: 'Inches (in)', value: '0', when: { mode: 'individual', unit: 'ftin' } },
      { id: 'quantity', label: 'Quantity', kind: 'numeric', value: '1', when: { mode: 'individual' } },
    ],
    [
      {
        id: 'roomUnit',
        label: 'Room unit',
        value: 'm',
        options: { m: 'Metres', ft: 'Feet', cm: 'Centimetres', mm: 'Millimetres', yd: 'Yards' },
        when: { mode: 'room' },
      },
    ],
    [
      { id: 'roomLength', label: 'Room length', value: '4', when: { mode: 'room' } },
      { id: 'roomWidth', label: 'Room width', value: '3', when: { mode: 'room' } },
    ],
    [
      { id: 'roomOpening', label: 'Doorway width (optional)', value: '0.8', when: { mode: 'room' } },
      { id: 'roomOpeningQty', label: 'Doors / gaps', kind: 'numeric', value: '1', when: { mode: 'room' } },
    ],
  ],
  helper: '',
  calculate: (values) => {
    const merged = { ...defaults, ...values };
    const e = estimate(merged);
    const ft = e.net.over(scales.ft);
    const parts: string[] = [e.net.show(6) + ' m'];
    if (e.wastePct.n > 0n) {
      parts.push('With ' + e.wastePct.full() + '% extra · ' + e.order.over(scales.ft).show(4) + ' ft · ' + e.order.show(6) + ' m');
    }
    if (merged.joints === 'no') {
      if (e.warning) {
        parts.push(e.warning);
      } else {
        parts.push('Boards needed · ' + (e.boards ?? 0n).toLocaleString('en-GB'));
        parts.push('Total material purchased · ' + e.purchased!.over(scales.ft).show(4) + ' ft (' + e.purchased!.show(4) + ' m)');
        parts.push('Leftover material · ' + e.leftover!.over(scales.ft).show(4) + ' ft (' + e.leftover!.show(4) + ' m)');
        if (e.kerfLoss.n > 0n) parts.push('Saw-cut loss · ' + e.kerfLoss.times(1000).show(2) + ' mm');
      }
    } else {
      parts.push('Minimum boards · ' + e.minimum.toLocaleString('en-GB'));
    }
    if (e.cost !== null) parts.push('Estimated cost · ' + linearMoney(e.cost));
    return {
      main: ft.show(4) + ' ft',
      detail: parts.join('\n'),
      key: ft.full(),
    };
  },
  table: {
    headers: ['Linear feet', 'Inches', 'Metres'],
    rows: linearChartSizes.map((n) => [
      n.toLocaleString('en-GB'),
      (n * 12).toLocaleString('en-GB'),
      feet(n).full(),
    ]),
  },
  guide: {
    formula: 'Linear feet = Length × Quantity',
    sections: [
      ['What is a linear foot?', ''],
      [
        'Linear feet conversion chart',
        'Exact conversions using 1 foot = 12 inches = 0.3048 metres.',
        0,
      ],
    ],
    furtherReading: [],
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
        'Measure along the wall where each run of cabinets will sit. Leave out gaps for appliances and count each corner once. Add the lengths in inches and divide by 12 to get linear feet. Keep separate totals for wall and base cabinets.',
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
