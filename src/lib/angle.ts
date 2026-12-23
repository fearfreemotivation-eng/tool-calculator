import { parse } from './convert';
import { decimal, fraction, type Entry, type Reading } from './measure';

export function radians(raw: string, places = 6) {
  const degrees = parse(raw);
  const digits = raw.trim().replaceAll(',', '').replace('−', '-');
  const scale = 10n ** BigInt(digits.split('.')[1]?.length ?? 0);
  const exact = fraction(BigInt(digits.replace('.', '')), 180n * scale, 'π');
  return { exact, value: decimal((degrees * Math.PI) / 180, places) };
}
export function degrees(raw: string) {
  const input = raw.trim().replace('−', '-').replace(/pi/i, 'π');
  if (!input.includes('π')) return (parse(input) * 180) / Math.PI;
  const match = /^([+-]?)(\d*(?:\.\d+)?)\s*π(?:\s*\/\s*(\d+(?:\.\d+)?))?$/.exec(
    input,
  );
  if (!match)
    throw Error('Enter radians as a number or a fraction such as π/2.');
  const divisor = Number(match[3] ?? 1);
  if (!divisor) throw Error('The denominator cannot be zero.');
  return ((match[1] === '-' ? -1 : 1) * Number(match[2] || 1) * 180) / divisor;
}
export function angle({ raw, places, mode }: Entry): Reading {
  if (mode === 'rad') {
    const deg = degrees(raw);
    return {
      main: decimal(deg, places) + ' °',
      detail: decimal((deg * Math.PI) / 180, places) + ' rad',
      swap: { mode: 'deg', raw: String(deg) },
    };
  }
  const { exact, value } = radians(raw, places);
  return {
    main: exact + ' rad',
    detail: 'Decimal: ' + value + ' rad',
    key: String(parse(raw)),
    swap: { mode: 'rad', raw: exact },
  };
}
export const angleTable = {
  headers: ['Degrees', 'Exact (rad)', 'Decimal (rad)'],
  rows: [0, 10, 30, 45, 60, 90, 100, 180, 360].map((n) => {
    const { exact, value } = radians(String(n));
    return [String(n) + '°', exact, value];
  }),
};
