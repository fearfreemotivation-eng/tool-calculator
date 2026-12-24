import { kgPerLb, lbPerStone } from './convert';
import { mixedWeight } from './weight';
import { nist } from './guides';
import { exact, picks, type Exact } from './exact';
import { places, weightsAct, type ToolForm } from './toolForm';
const lb = (kg: number) => exact(kg).over(kgPerLb);
export function splitWeight(
  n: Exact,
  base: number,
  places: number,
  major: string,
  minor: string,
) {
  let whole = n.over(base).floor();
  let rest = n.minus(whole * BigInt(base)).show(places);
  if (rest === String(base)) {
    whole++;
    rest = '0';
  }
  return whole.toLocaleString('en-GB') + ' ' + major + ' ' + rest + ' ' + minor;
}
const mixed = (n: Exact, d: number) =>
  splitWeight(n, lbPerStone, d, 'st', 'lb');
const example = lb(0.2);
export const pounds: ToolForm = {
  rows: [
    [places(10, 6)],
    [{ id: 'amount', label: 'Kilograms (kg)', value: '0.2' }],
  ],
  helper: 'Choose how many decimal places to show for each weight.',
  presets: { ...picks([0.2, 1, 5, 70]), '0.5': '0.5' },
  calculate({ amount, direction, places }) {
    const n = exact(amount),
      reverse = direction === 'reverse',
      d = +places;
    const weight = reverse ? n : n.over(kgPerLb),
      oz = weight.times(16);
    const result = reverse ? n.times(kgPerLb) : weight;
    return {
      main: result.show(d) + (reverse ? ' kg' : ' lb'),
      detail:
        (reverse ? result : n).times(1000).show(d) +
        ' g · ' +
        oz.show(d) +
        ' oz\n' +
        splitWeight(oz, 16, d, 'lb', 'oz') +
        ' · ' +
        mixed(weight, d),
      key: reverse ? undefined : n.full(),
      swap: {
        amount: result.show(20, false),
        direction: reverse ? 'forward' : 'reverse',
      },
    };
  },
  table: {
    headers: ['Kilograms (kg)', 'Pounds (lb)'],
    rows: [0.1, 0.2, 0.5, 1, 2, 5, 10, 70].map((n) => [
      String(n),
      lb(n).show(6),
    ]),
  },
  guide: {
    formula: 'lb = kg ÷ ' + kgPerLb,
    sections: [
      [
        'From kilograms to pounds',
        '200 g is about ' +
          example.show(6) +
          ' lb. Divide the weight in kilograms by the number of kilograms in one pound.',
      ],
      [
        'Everyday weights in pounds',
        'The second column shows pounds to six decimal places.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A 200 g packet',
            '0.2 kg weighs about ' + example.times(16).show(4) + ' oz.',
          ],
          ['A 5 kg bag', '5 kg weighs about ' + lb(5).show(6) + ' lb.'],
          [
            'A scale reading of 70 kg',
            'In stone and pounds, 70 kg is about ' +
              mixedWeight(70 / kgPerLb) +
              '.',
          ],
        ],
      },
      {
        heading: 'Pounds back to kilograms',
        paragraphs: [
          'Multiply pounds by ' +
            kgPerLb +
            ' to get kilograms. Swap lets you start with a reading in pounds.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Reading the decimal part as ounces',
            'There are 16 ounces in a pound. Multiply the fraction of a pound by 16 to find the extra ounces.',
          ],
        ],
      },
    ],
    faq: [
      ['How much is 0.2 kg in lb?', 'It’s about ' + example.show(6) + ' lb.'],
      [
        'How many pounds are in 1 kg?',
        'One kilogram is about ' + lb(1).show(6) + ' lb.',
      ],
      [
        'How does a kilos to pounds calculator work?',
        'It divides the kilos you enter by ' +
          kgPerLb +
          ' and rounds the answer for display.',
      ],
      [
        'Can it show ounces?',
        'Yes. The result includes total ounces and a separate reading in pounds and ounces.',
      ],
      [
        'How do I convert kilos to stone and pounds?',
        'Convert to pounds first. Count complete groups of 14 lb as stones and keep the remainder in pounds.',
      ],
      [
        'How do I convert pounds back to kg?',
        'Each pound adds ' +
          kgPerLb +
          ' kg. Multiply your reading in pounds by that amount.',
      ],
    ],
    sources: [weightsAct, nist],
  },
};
