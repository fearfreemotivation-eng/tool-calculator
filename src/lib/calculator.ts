import { temperatureText } from './heat';
import { jugChart, jugDensities, jugNumber } from './jug';
import { type Id, tools } from '../config';
import {
  carryNote,
  parse,
  parsePounds,
  fmt,
  splitStone,
  mixed,
  pounds,
  kgPerLb,
  lbPerStone,
  kg,
  ml,
  grams,
  temperature,
  densities,
  liquidDensities,
  volumes,
  fluid,
  ounces,
} from './convert';

export const presets: Partial<Record<Id, number[]>> = {
  ounce: [5, 28, 0.5, 2.5, 8, 16],
  heat: [-40, 0, 32, 68, 212],
};
export function defaults(id: Id) {
  return {
    id,
    raw: String(tools[id].initial),
    extra: '0',
    reverse: false,
    food: 'Water',
    custom: '',
    volume: 'L' as keyof typeof volumes,
    mode: 'oz' as keyof typeof ounces | 'fluid',
    region: 'UK fl oz' as keyof typeof fluid,
  };
}
export type State = ReturnType<typeof defaults>;
export function density(s: State) {
  const options: Record<string, number> = s.id === 'liquid' ? liquidDensities : s.id === 'jug' ? jugDensities : densities;
  const d =
    s.food === 'Custom'
      ? parse(s.custom)
      : options[s.food];
  if (!(d > 0)) throw Error('Enter a positive density.');
  return d;
}
export function labels(s: State) {
  const input = {
    stone: 'Pounds (lb)',
    liquid: 'Volume (' + s.volume + ')',
    jug: 'Grams (g)',
    heat: 'Fahrenheit (°F)',
    ounce:
      s.mode === 'fluid'
        ? s.region
        : s.mode === 'oz'
          ? 'Ounces (oz)'
          : 'Troy ounces',
  }[s.id];
  const output = {
    stone: 'Stone (st)',
    liquid: 'Kilograms (kg)',
    jug: 'Millilitres (ml)',
    heat: 'Kelvin (K)',
    ounce: 'Grams (g)',
  }[s.id];
  return s.reverse ? output : input;
}
function liquidResult(value: number, volume: State['volume']) {
  return fmt(value, volume === 'L' ? 4 : 2);
}

function massUnit(n: number, places: number) {
  if (!Number.isFinite(n)) throw Error('Try a smaller number.');
  return n.toLocaleString('en-GB', n < 1
    ? { maximumSignificantDigits: 4 }
    : { maximumFractionDigits: places });
}

export function calculate(s: State) {
  const { id, reverse: r, mode, region, volume } = s;
  const n = parse(s.raw, id === 'ounce');
  if (id === 'stone') {
    const extra = r ? parsePounds(s.extra) : 0;
    const lb = r ? pounds(n, extra) : n;
    const { st, rest } = splitStone(lb);
    return {
      main: r ? fmt(lb) + ' lb' : mixed(lb),
      detail: carryNote(n, extra, lb) + fmt(lb / lbPerStone, 4) + ' st · ' + fmt(lb * kgPerLb) + ' kg',
      value: r ? lb : st,
      extra: r ? 0 : rest,
    };
  }
  if (id === 'heat') {
    const { f, k, c } = temperature(n, r);
    return {
      main: temperatureText(fmt(r ? f : k)) + (r ? ' °F' : ' K'),
      detail: temperatureText(fmt(c)) + ' °C',
      value: r ? f : k,
    };
  }
  const isMass = id === 'ounce' && mode !== 'fluid';
  const d = isMass ? 1 : density(s);
  const unit = mode === 'fluid' ? region : mode;
  const value =
    id === 'liquid'
      ? kg(n, d, volume, r)
      : id === 'jug'
        ? ml(n, d, r)
        : grams(n, unit, d, r);
  const suffix =
    id === 'liquid'
      ? r
        ? volume
        : 'kg'
      : id === 'jug'
        ? r
          ? 'g'
          : 'ml'
        : r
          ? unit
          : 'g';
  if (id === 'liquid') {
    const secondary = r ? '' : [
      massUnit(value * 1000, 2) + ' g',
      massUnit(value / kgPerLb, 3) + ' lb',
      massUnit(value / 0.028349523125, 2) + ' oz',
    ].join(' · ');
    const detail = (s.food === 'Custom' ? 'Custom density ' : s.food + ' · Approx. density ') + d + ' kg/L';
    return { main: liquidResult(value, volume) + ' ' + suffix, secondary, detail, value };
  }
  if (id === 'jug') {
    const amount = jugNumber(value);
    const rounded = jugNumber(Math.round(value));
    const secondary = !r && value >= 10 && value <= 2000 && amount !== rounded
      ? 'About ' + rounded + ' ml in a measuring jug' : '';
    const shownDensity = d.toLocaleString('en-GB', {
      maximumSignificantDigits: s.food === 'Custom' ? 17 : 5,
    });
    const detail = (s.food === 'Custom' ? 'Custom density ' : s.food + ' · Approx. density ') + shownDensity + ' g/ml';
    return { main: amount + ' ' + suffix, secondary, detail, value };
  }
  const detail = isMass
    ? '1 ' + unit + ' = ' + ounces[mode] + ' g'
    : 'Approximate density · ' + d + ' g/ml';
  return { main: fmt(value) + ' ' + suffix, detail, value };
}
// Keep generated input values at round-trip precision. Only the visible
// field is shortened, and manual input replaces the precise value.
function rawNumber(value: number) {
  return value.toLocaleString('en-GB', {
    useGrouping: false,
    maximumSignificantDigits: 17,
  });
}
export function stoneFields(st: number, rest: number) {
  return Number(fmt(rest)) === lbPerStone
    ? { raw: String(st + 1), extra: '0' }
    : { raw: String(st), extra: rawNumber(rest) };
}
export function swapped(s: State) {
  const out = calculate(s);
  const values =
    s.id === 'stone' && !s.reverse
      ? stoneFields(out.value, out.extra!)
      : { raw: rawNumber(out.value), extra: '0' };
  return { ...s, ...values, reverse: !s.reverse };
}
export function tables(s: State) {
  function grid(
    headers: string[],
    values: number[],
    row: (n: number) => string[],
  ) {
    return { headers, rows: values.map((n) => [String(n), ...row(n)]) };
  }
  switch (s.id) {
    case 'stone':
      return [
        grid(
          ['lb', 'Stone and pounds', 'Decimal st'],
          [14, 98, 100, 112, 140, 150, 180],
          (n) => [mixed(n), fmt(n / lbPerStone, 4)],
        ),
      ];
    case 'heat':
      return [
        grid(
          s.reverse ? ['K', '°F', '°C'] : ['°F', 'K', '°C'],
          s.reverse
            ? [0, 100, 200, 233.15, 250, 255.37, 273.15, 293.15, 298.15, 300, 310.15, 373.15]
            : [-459.67, -40, 0, 1, 32, 50, 59, 68, 77, 98.6, 100, 212],
          (n) => {
            const { f, k, c } = temperature(n, s.reverse);
            return [fmt(s.reverse ? f : k), fmt(c)];
          },
        ),
      ];
    case 'ounce': {
      const u = s.mode === 'fluid' ? s.region : s.mode;
      const d = s.mode === 'fluid' ? density(s) : 1;
      const g = s.mode === 'fluid' ? s.food + ' (g)' : 'g';
      return [
        grid([u, g], [0.5, 1, 2.5, 4, 5, 8, 16, 28], (n) => [
          fmt(grams(n, u, d)),
        ]),
        grid([g, u], [100, 250, 500], (n) => [fmt(grams(n, u, d, true))]),
      ];
    }
    case 'jug':
      return [jugChart(s.food, density(s), s.reverse)];
    case 'liquid': {
      const foods = [
        s.food,
        ...Object.keys(densities).filter(
          (f) => f !== s.food && f !== 'Wheat flour',
        ),
      ];
      const factors = foods.map((food) => density({ ...s, food }));
      return [
        grid(
          [
            s.volume,
            ...foods.map((f) => f + ' (kg)'),
          ],
          [0.5, 1, 2, 5, 10],
          (n) =>
            factors.map((d) => liquidResult(kg(n, d, s.volume), s.volume)),
        ),
      ];
    }
  }
}
