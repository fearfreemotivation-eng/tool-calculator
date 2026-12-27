import { parse } from './convert';
import { exact, Exact } from './exact';
import { decimal, fraction, type Entry } from './measure';

function signed(raw: string) {
  parse(raw);
  const digits = raw.trim().replace('−', '-');
  const magnitude = exact(digits.replace(/^[+-]/, ''));
  return digits.startsWith('-')
    ? new Exact(-magnitude.n, magnitude.d)
    : magnitude;
}

function fromRadians(raw: string) {
  const input = raw.trim().replace('−', '-').replace(/pi/i, 'π');
  if (!input.includes('π')) {
    const value = parse(input);
    return value === 0 ? { ratio: exact(0), value } : { value };
  }
  const match = /^([+-]?)(\d*(?:\.\d+)?)\s*π(?:\s*\/\s*(\d+(?:\.\d+)?))?$/.exec(
    input,
  );
  if (!match)
    throw Error('Enter radians as a number or a fraction such as π/2.');
  const divisor = exact(match[3] ?? 1);
  if (!divisor.n) throw Error('The denominator cannot be zero.');
  const ratio = signed(match[1] + (match[2] || '1'))
    .times(180)
    .over(divisor);
  return { ratio, value: (asNumber(ratio) * Math.PI) / 180 };
}

function asNumber(ratio: Exact) {
  return Number(ratio.n) / Number(ratio.d);
}

export function degrees(raw: string) {
  const { ratio, value } = fromRadians(raw);
  return ratio ? asNumber(ratio) : (value * 180) / Math.PI;
}

function piForm(ratio: Exact) {
  return fraction(ratio.n, 180n * ratio.d, 'π');
}

export function radians(raw: string, places = 6) {
  const ratio = signed(raw);
  return {
    exact: piForm(ratio),
    value: decimal((asNumber(ratio) * Math.PI) / 180, places),
  };
}

// The source survives swaps, including non-terminating degrees and numeric radians.
export function angle({ mode, places, raw }: Entry, source?: Entry) {
  const input = source ?? { mode, raw };
  const { ratio, value } =
    input.mode === 'rad'
      ? fromRadians(input.raw)
      : { ratio: signed(input.raw), value: (parse(input.raw) * Math.PI) / 180 };
  const deg = ratio ? asNumber(ratio) : (value * 180) / Math.PI;
  const rad = decimal(value, places);
  const degreeText = decimal(deg, places);
  const reverse = mode === 'rad';
  const pi = ratio && piForm(ratio);
  const key =
    ratio && ratio.n % ratio.d === 0n ? String(ratio.floor()) : undefined;
  const main = reverse ? degreeText + ' °' : (pi ?? rad) + ' rad';
  const detail = reverse ? rad + ' rad' : pi ? 'Decimal: ' + rad + ' rad' : '';
  const swap = reverse
    ? { mode: 'deg', raw: String(deg) }
    : { mode: 'rad', raw: pi ?? input.raw };
  const steps: [string, string][] = [];
  const typed =
    ratio?.n === 0n ? '0' : raw.trim().replace(/pi/i, 'π').replace('-', '−');
  if (reverse) {
    const shown = signed(degreeText);
    const equal = ratio && shown.n * ratio.d === ratio.n * shown.d;
    const end = (equal ? ' = ' : ' ≈ ') + degreeText + '°';
    const expression = typed + ' × 180 ÷ π';
    if (ratio && ratio.n) {
      steps.push(['Enter your angle', expression]);
      const coefficient = fraction(ratio.n, ratio.d * 180n);
      steps.push([
        'Cancel π',
        (coefficient === '1' ? '180' : coefficient + ' × 180') + end,
      ]);
    } else steps.push(['Calculate the angle', expression + end]);
  } else if (pi) {
    const term =
      source && ratio
        ? fraction(ratio.n, ratio.d)
        : typed.replace(/^\+/, '').replace(/^−0$/, '0');
    const factor = term.includes('/') ? '(' + term + ')' : term;
    steps.push(['Enter your angle', factor + ' × π ÷ 180']);
    if (factor + 'π/180' !== pi)
      steps.push(['Simplify the fraction', factor + 'π/180 = ' + pi]);
    if (pi !== rad)
      steps.push(['Calculate the decimal value', pi + ' ≈ ' + rad + ' rad']);
  } else {
    steps.push([
      'Use the unrounded angle',
      typed + ' × π ÷ 180 ≈ ' + rad + ' rad',
    ]);
  }
  const turns = ratio ? ratio.over(360).floor() : Math.trunc(deg / 360);
  const remainder = ratio
    ? Number(ratio.n % (360n * ratio.d)) / Number(ratio.d)
    : deg % 360;
  const part =
    ratio && remainder
      ? fraction(
          (ratio.n < 0n ? -ratio.n : ratio.n) % (360n * ratio.d),
          360n * ratio.d,
        )
      : '';
  return { main, detail, swap, key, steps, turns, remainder, part, deg, pi };
}

export const angleTable = {
  headers: ['Degrees', 'Exact (rad)', 'Decimal (rad)'],
  rows: [
    0, 10, 15, 30, 45, 60, 90, 100, 120, 135, 150, 180, 210, 225, 240, 270, 300,
    315, 330, 360,
  ].map((n) => {
    const { exact, value } = radians(String(n));
    return [String(n) + '°', exact, value];
  }),
};
