import { parse, volumes, fluid } from './convert';
import { decimal } from './measure';
import { places, weightsAct, type ToolForm } from './toolForm';
import { nist } from './guides';
const uk = volumes['UK pint'],
  us = (fluid['US fl oz'] * 16) / 1000;
const litres = (n: number, f = uk) => decimal(n * f, 10);
const examples = (size: number) =>
  [2, 3, 5].map(l => decimal(l / size, 2)).join(', ').replace(/, ([^,]+)$/, ' and $1');
const sizes = [0.5, 1, 2, 4, 6, 8];
const label = (n: number) => (n === 0.5 ? '½' : String(n));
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
  presets: Object.fromEntries(sizes.map((n) => [label(n), String(n)])),
  helper: 'Enter a number or a fraction such as 1/2.',
  calculate({ standard, amount, places, direction }) {
    const n = parse(amount, true);
    if (n < 0) throw Error('Enter zero or more.');
    const factor = standard === 'UK' ? uk : us,
      reverse = direction === 'reverse';
    const l = reverse ? n : n * factor,
      converted = reverse ? n / factor : l;
    return {
      main:
        decimal(converted, +places) +
        (reverse
          ? ' ' + standard + (converted === 1 ? ' pint' : ' pints')
          : ' L'),
      detail:
        decimal(l * 1000, 10) +
        ' ml · ' +
        (standard === 'UK' ? 'UK imperial' : 'US liquid'),
      key: reverse ? undefined : label(n),
      swap: {
        direction: reverse ? 'forward' : 'reverse',
        amount: converted.toLocaleString('en-GB', {
          useGrouping: false,
          maximumSignificantDigits: 17,
        }),
      },
    };
  },
  table: {
    headers: ['Pints', 'UK litres', 'US liquid (litres)'],
    rows: sizes.map((n) => [label(n), litres(n), litres(n, us)]),
  },
  guide: {
    formula: 'Litres = pints × litres per pint',
    sections: [
      [
        'Choosing the pint size',
        'Use ' +
          uk +
          ' litres for a UK pint or ' +
          litres(1, us) +
          ' litres for a US liquid pint. Multiply the litres by 1,000 for millilitres.',
      ],
      [
        'UK and US pint sizes',
        'Read across to compare the same number of pints.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A four-pint milk bottle',
            'Four UK pints hold ' + litres(4) + ' litres.',
          ],
          [
            'A two-pint milk bottle',
            'Two UK pints give you ' + litres(2) + ' litres of milk.',
          ],
          [
            'Half a pint',
            'Half a UK pint fills a jug to about ' +
              decimal(uk * 500, 1) +
              ' ml.',
          ],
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
            'Using the wrong recipe measure',
            'Check where the recipe came from. A US liquid pint is smaller than a British pint.',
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
