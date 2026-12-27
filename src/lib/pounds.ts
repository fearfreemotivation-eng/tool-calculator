import { kgPerLb, lbPerStone } from './convert';
import { mixedWeight } from './weight';
import { nist } from './guides';
import { exact, picks, type Exact } from './exact';
import { places, weightsAct, type ToolForm, type Values } from './toolForm';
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
const example = lb(0.2);

export function poundsTable(reverse: boolean) {
  const headers = ['Kilograms (kg)', 'Pounds (lb)'];
  const sizes = reverse ? [0.5, 1, 2, 5, 10, 14, 100, 150] : [0.1, 0.2, 0.5, 1, 2, 5, 10, 70];
  return {
    headers: reverse ? headers.reverse() : headers,
    rows: sizes.map(n => [String(n), (reverse ? exact(n).times(kgPerLb) : lb(n)).show(6)]),
  };
}

// The generated text is for editing only. Until an edit, use the original ratio.
export function poundsReading({ amount, direction, places }: Values, original?: string) {
  const reverse = direction === 'reverse';
  const d = Number(places);
  const source = exact(original ?? amount);
  const fromKg = original === undefined ? !reverse : reverse;
  const weight = fromKg ? source.over(kgPerLb) : source;
  const kg = fromKg ? source : source.times(kgPerLb);
  const oz = weight.times(16);
  const result = reverse ? kg : weight;
  const input = reverse ? weight : kg;
  const grams = kg.times(1000).show(2) + ' g';
  const ounces = oz.show(2) + ' oz';
  const support = reverse ? grams : grams + ' · ' + ounces;
  const extra = [];
  if (reverse) extra.push(ounces);
  if (weight.floor()) {
    const pair = splitWeight(exact(oz.show(2, false)), 16, 2, 'lb', 'oz');
    if (!pair.endsWith(' 0 oz')) extra.push(pair);
  }
  if (weight.floor() >= BigInt(lbPerStone)) {
    const pair = splitWeight(exact(weight.show(2, false)), lbPerStone, 2, 'st', 'lb');
    extra.push(pair.replace(/ 0 lb$/, ''));
  } else if (weight.n) extra.push(weight.over(lbPerStone).show(2) + ' st');
  return {
    main: result.show(d) + (reverse ? ' kg' : ' lb'),
    detail: [support, ...extra].join('\n'),
    key: input.full(false),
    generated: input.show(d, false),
    swap: { amount: result.show(d, false), direction: reverse ? 'forward' : 'reverse' },
  };
}

export const pounds: ToolForm = {
  rows: [
    [places(10, 6)],
    [{ id: 'amount', label: 'Kilograms (kg)', value: '0.2' }],
  ],
  helper: 'Choose how many decimal places to show in the result.',
  presets: { ...picks([0.2, 1, 5, 70]), '0.5': '0.5' },
  calculate: values => poundsReading(values),
  table: poundsTable(false),
  guide: {
    formula: 'lb = kg ÷ ' + kgPerLb,
    sections: [
      [
        'From kilograms to pounds',
        'Divide the weight in kilograms by the number of kilograms in one pound.',
      ],
      [
        'KG to Pounds Conversion Chart',
        'The second column shows the result to six decimal places.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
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
      [
        'How many pounds are in 1 kg?',
        `One kilogram is about ${lb(1).show(6)} lb. For an accurate conversion, divide kilograms by ${kgPerLb}. Round the final answer to the number of decimal places you need.`,
      ],
      [
        'How do I convert kg to lb without a calculator?',
        `For a quick estimate, double the kilos and add a tenth of that result. For 50 kg, double 50 to get 100, then add 10. That gives you 110 lb, close to the more precise ${lb(50).show(2)} lb.`,
      ],
      [
        'How many pounds is 200 g?',
        `200 g is 0.2 kg, or about ${example.show(6)} lb. Divide grams by 1,000 before entering the weight in kilograms.`,
      ],
      [
        'How do I convert decimal pounds to pounds and ounces?',
        'Multiply the fractional part by 16 to find the extra ounces. The calculator gives both the total in ounces and a separate pounds and ounces reading, so you can match your scales.',
      ],
      [
        'How do I convert pounds to stone?',
        `Count each complete group of 14 lb as a stone and keep the remaining pounds. To check the original weight in kilos, multiply the total pounds by ${kgPerLb}.`,
      ],
    ],
    sources: [weightsAct, nist],
  },
};
