import { exact, type Exact } from './exact';
import { volumes, fluid } from './convert';
import { decimal } from './measure';
import { places, weightsAct, type ToolForm } from './toolForm';
import { nist } from './guides';
const uk = volumes['UK pint'],
  us = (fluid['US fl oz'] * 16) / 1000;
const litres = (n: number, f = uk) => decimal(n * f, 10);
const examples = (size: number) =>
  [2, 3, 5].map(l => decimal(l / size, 2)).join(', ').replace(/, ([^,]+)$/, ' and $1');
const sizes = [0.5, 1, 2, 4, 6, 8];
const label = (n: string) => n === '0.5' ? '½' : n === '1.5' ? '1½' : n;

export function pintAmount(raw: string) {
  const text = raw.trim().replace(/^\+/, '');
  if (/^[-−]/.test(text)) throw Error('Enter zero or more. Negative amounts are not valid.');
  if (!/[½/]/.test(text)) return exact(text);
  const half = /^(\d+)?\s*½$/.exec(text);
  if (half) return exact(half[1] || 0).plus('0.5');
  const parts = /^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(text);
  if (!parts) throw Error('Enter a fraction such as 1/2 or 1 1/2.');
  if (!BigInt(parts[3])) throw Error('The bottom number of a fraction cannot be zero.');
  return exact(parts[1] || 0).plus(exact(parts[2]).over(parts[3]));
}

// Keep the requested three decimal places for estimates, including 0.710 and 1.760.
// If rounding would erase a positive amount, retain three significant digits.
function display(value: Exact, places: number, group = true) {
  if (value.n && 2n * value.n * 10n ** BigInt(places) < value.d) {
    const zeros = value.d.toString().length - value.n.toString().length;
    const digits = value.n * 10n ** BigInt(zeros) < value.d ? zeros + 3 : zeros + 2;
    return value.show(digits, group);
  }
  const shown = value.show(places, group);
  return places === 3 && shown.includes('.') && (value.n * 1000n) % value.d
    ? shown.padEnd(shown.indexOf('.') + 4, '0') : shown;
}

export function pintInput(raw: string, places: number) {
  return display(pintAmount(raw), places, false);
}

export const pintTitle = (reverse: boolean) =>
  reverse ? 'Litres to pints conversion chart' : 'Pints to litres conversion chart';

export function pintChart(reverse: boolean) {
  const quantities = reverse
    ? [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5, 8, 10]
    : [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20];
  return {
    headers: reverse ? ['Litres', 'UK pints', 'US pints'] : ['Pints', 'UK litres', 'US litres'],
    rows: quantities.map(n => [
      reverse ? String(n) : label(String(n)),
      ...[uk, us].map(f => display(reverse ? exact(n).over(f) : exact(n).times(f), 3)),
    ]),
  };
}

export const pints: ToolForm = {
  rows: [
    [
      {
        id: 'standard',
        label: 'Pint type',
        value: 'UK',
        options: { UK: 'UK imperial', US: 'US liquid' },
      },
      places(10, 3),
    ],
    [{ id: 'amount', label: 'UK pints', kind: 'fraction', value: '1' }],
  ],
  presets: Object.fromEntries(sizes.map((n) => [label(String(n)), String(n)])),
  helper: 'Enter a number or a fraction such as 1/2.',
  calculate({ standard, amount, places, direction }) {
    const n = pintAmount(amount);
    const factor = standard === 'UK' ? uk : us;
    const reverse = direction === 'reverse';
    const volume = reverse ? n : n.times(factor);
    const converted = reverse ? n.over(factor) : volume;
    const ml = volume.times(1000);
    const unit = reverse ? ' ' + standard + (converted.n === converted.d ? ' pint' : ' pints') : ' L';
    return {
      main: display(converted, +places) + unit,
      detail: display(ml, 0) + ' ml · ' + (standard === 'UK' ? 'UK imperial' : 'US liquid'),
      key: reverse ? n.full(false) : label(n.full(false)),
      swap: {
        direction: reverse ? 'forward' : 'reverse',
        amount: converted.full(false),
      },
    };
  },
  table: pintChart(false),
  guide: {
    sections: [
      ['How to convert pints to litres', 'To convert pints to litres, multiply the number of pints by the size of one pint in litres.'],
      [pintTitle(false), '', 0],
    ],
    furtherReading: [
      {
        heading: "What's the difference between UK and US pints?",
        paragraphs: [
          "A UK pint holds about 95 ml more than a US liquid pint. That difference can matter when you're following a recipe.",
          'For example, two UK pints contain about 1,137 ml, while two US liquid pints contain about 946 ml.',
          "If you're using an American recipe, select US liquid pints before measuring your ingredients.",
        ],
      },
      {
        heading: 'Litres back to pints',
        paragraphs: [
          'Divide the litres by the size of one pint. Swap keeps your choice of pint.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Rounding too early',
            'One UK pint ≈ 0.568 L. Use the full conversion factor before rounding the total.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How many litres are in a pint?',
        `A UK pint holds exactly ${uk} litres. A US liquid pint holds ${litres(1, us)} litres. Each pint is an eighth of its own gallon, and the US gallon is smaller.`,
      ],
      [
        'How do I convert pints to litres?',
        `Multiply UK pints by ${uk} or US liquid pints by ${litres(1, us)}. For example, four UK pints of milk fill ${litres(4)} litres.`,
      ],
      [
        'How many pints are in 2, 3 and 5 litres?',
        `For 2, 3 and 5 litres, the UK equivalents are about ${examples(uk)} pints respectively. In US liquid pints, the figures are about ${examples(us)}.`,
      ],
      [
        'How many ml are in half a pint?',
        `Pour about ${decimal(uk * 500, 2)} ml for a UK half pint or ${decimal(us * 500, 2)} ml for a US liquid half pint. Check the recipe’s origin before measuring, especially if your jug has only metric markings.`,
      ],
      [
        'How many UK pints are in a litre?',
        `A litre is about ${decimal(1 / uk, 4)} UK pints. Divide the number of litres by ${uk} to convert larger amounts.`,
      ],
    ],
    sources: [weightsAct, nist],
  },
};
