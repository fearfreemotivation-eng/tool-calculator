import type { State } from './calculator';
export function suffix(s: State) {
  if (s.reverse)
    return { stone: 'st', heat: 'K', ounce: 'g', jug: 'ml', liquid: 'kg' }[
      s.id
    ];
  return {
    stone: 'lb',
    heat: '°F',
    ounce: s.mode === 'fluid' ? s.region : s.mode,
    jug: 'g',
    liquid: s.volume,
  }[s.id];
}
export const quantities = (main: string) =>
  main.split(/ (?=\d)/).map((part) => {
    const [digits, ...unit] = part.split(' ');
    return { digits, unit: unit.join(' ') };
  });
export const spaced = (value: string) =>
  value.replace(/(\d) (?=[a-z°])/gi, '$1\u00a0');
