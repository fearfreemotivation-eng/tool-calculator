import { exact } from './exact';
import { lbPerStone, parse } from './convert';

export const poundPresets = [100, 130, 150, 200, 260, 280];
export const stonePresets = [7, 10, 12, 14, 18, 20];
export const stoneTitle = (reverse: boolean) =>
  reverse ? 'Stone to pounds conversion chart' : 'Pounds to stone conversion chart';

export const stoneChartHelp = (reverse: boolean) => reverse
  ? 'Each extra stone adds 14 lb.'
  : 'Use the middle column for separate stone and pound fields. Use the last column if the form asks for a single number in stone.';

export class WeightError extends Error {
  constructor(message: string, readonly field: 'amount' | 'extra' = 'amount') {
    super(message);
  }
}

function readWeight(raw: string, kind: 'lb' | 'st' | 'extra') {
  const message = {
    lb: 'Enter a valid weight in pounds.',
    st: 'Enter a whole number of stones.',
    extra: 'Enter extra pounds from 0 to less than 14.',
  }[kind];
  const invalid = new WeightError(message, kind === 'extra' ? 'extra' : 'amount');
  let n;
  try {
    n = parse(raw);
  } catch {
    throw invalid;
  }
  if (n < 0) throw kind === 'extra' ? invalid : new WeightError('Weight cannot be negative.');
  if ((raw.trim().split('.')[1]?.length ?? 0) > 6)
    throw kind === 'lb' ? new WeightError('Use up to six decimal places.') : invalid;
  const value = exact(raw.trim().replace(/^[+−-]/, ''));
  if (kind === 'st' && value.n % value.d !== 0n) throw invalid;
  if (kind === 'extra' && value.floor() >= BigInt(lbPerStone)) throw invalid;
  return value;
}

export function stoneReading({ raw, extra, reverse }: { raw: string; extra: string; reverse: boolean }) {
  const input = readWeight(raw, reverse ? 'st' : 'lb');
  const weight = reverse
    ? input.times(lbPerStone).plus(readWeight(extra.trim() || '0', 'extra'))
    : input;
  if (weight.n > 1_000_000_000n * weight.d)
    throw new WeightError('Enter a valid weight up to 1,000,000,000 lb.');
  const stones = weight.over(lbPerStone);
  const whole = stones.floor();
  const base = whole * BigInt(lbPerStone);
  const remainder = weight.minus(base);
  const total = weight.full(false);
  const rest = remainder.full(false);
  const st = String(whole);
  // Round only the decimal stone display, including very small weights.
  const decimal = stones.n * 20_000n < stones.d ? '0' : stones.show(4, false);
  const mixed = st + ' st ' + rest + ' lb';
  return {
    secondary: undefined,
    main: reverse ? total + ' lb' : mixed,
    detail: decimal + ' st',
    value: Number(reverse ? total : st),
    extra: Number(rest),
    st, rest, total, decimal, mixed, base: String(base),
  };
}

export function stoneSteps(state: Parameters<typeof stoneReading>[0]) {
  const { st, rest, total, mixed, main, base } = stoneReading(state);
  const lines = state.reverse
    ? [st + ' × 14 = ' + base + ' lb.', ...(rest === '0' ? [] : [base + ' + ' + rest + ' = ' + total + ' lb.'])]
    : rest === '0'
      ? [total + ' ÷ 14 = ' + st + ' st.']
      : [
          total + ' ÷ 14 gives ' + st + (st === '1' ? ' whole stone.' : ' whole stones.'),
          st + ' × 14 = ' + base + ' lb.',
          total + ' − ' + base + ' = ' + rest + ' lb remaining.',
        ];
  return ['Input: ' + (state.reverse ? mixed : total + ' lb'), ...lines, 'Result: ' + main];
}

export function stoneChart(reverse: boolean) {
  const inputs = reverse
    ? [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20]
    : [14, 28, 70, 80, 90, 98, 100, 110, 112, 120, 130, 140, 150, 154, 160, 170, 180, 190, 200, 220, 240, 250, 260, 280, 300];
  return {
    headers: reverse ? ['Stone', 'Pounds'] : ['Pounds (lb)', 'Stone and pounds', 'Decimal stone'],
    rows: inputs.map(n => {
      const raw = String(n);
      const { total, mixed, decimal } = stoneReading({ raw, extra: '0', reverse });
      return reverse ? [raw, total] : [raw, mixed, decimal];
    }),
  };
}
