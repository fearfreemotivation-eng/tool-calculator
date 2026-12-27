import type { State } from './calculator';
export const ounceHelp = {
  oz: 'Use regular ounces for food, recipes and everyday weights.',
  'troy oz': 'Use troy ounces for precious metals such as gold and silver.',
  fluid: 'Choose UK or US fluid ounces and select your ingredient.',
};

export function ounceChart({ mode, region, reverse }: State) {
  const unit = mode === 'fluid' ? region.slice(0, 2) + ' fluid ounces'
    : mode === 'troy oz' ? 'troy ounces' : 'ounces';
  const direction = reverse ? 'Grams to ' + unit : unit[0].toUpperCase() + unit.slice(1) + ' to grams';
  return direction + ' conversion chart';
}

export function amountHelp(state: State) {
  const { id, reverse } = state;
  switch (id) {
    case 'stone':
      return undefined;
    case 'liquid':
      return undefined;
    case 'ounce':
      return `For 2½ ${suffix(state)}, type 2 1/2.`;
    case 'jug':
      return undefined;
    case 'heat':
      return reverse ? undefined : 'Tap +/− for a negative reading.';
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
