import type { State } from './calculator';
export function amountHelp({ id, reverse }: State) {
  switch (id) {
    case 'stone':
      return reverse ? 'Tap Swap to start with pounds only.' : 'Tap Swap to start with stone and pounds.';
    case 'liquid':
      return 'Choose the liquid and the volume unit.';
    case 'ounce':
      return 'You can type a fraction such as 2 1/2.';
    case 'jug':
      return 'Choose the ingredient you’re measuring.';
    case 'heat':
      return reverse ? 'Enter a value of zero or more in K.' : 'Tap +/− for a negative reading.';
  }
}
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

export function swapLabel(s: State) {
  const name = (reverse: boolean) => {
    if (s.id === 'stone') return reverse ? 'stone and pounds' : 'pounds';
    if (s.id === 'heat') return reverse ? 'kelvin' : 'Fahrenheit';
    if (s.id === 'ounce')
      return reverse
        ? 'grams'
        : s.mode === 'fluid'
          ? s.region
          : s.mode === 'oz'
            ? 'ounces'
            : 'troy ounces';
    if (s.id === 'jug') return reverse ? 'millilitres' : 'grams';
    return reverse ? 'kilograms' : s.volume === 'L' ? 'litres' : s.volume + 's';
  };
  return 'Swap to convert ' + name(!s.reverse) + ' to ' + name(s.reverse);
}
