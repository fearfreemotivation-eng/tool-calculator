import { parse, volumes, fluid } from './convert';
import { decimal } from './measure';
import { places, weightsAct, type ToolForm } from './toolForm';
import { nist } from './guides';
const uk = volumes['UK pint'],
  us = (fluid['US fl oz'] * 16) / 1000;
const litres = (n: number, f = uk) => decimal(n * f, 10);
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
        'What is the UK pint to litre conversion factor?',
        'Multiply by ' +
          uk +
          '. One UK pint holds ' +
          decimal(uk * 1000, 5) +
          ' ml.',
      ],
      [
        'How many litres are in 4 UK pints?',
        'A four-pint bottle holds ' + litres(4) + ' litres.',
      ],
      [
        'Why does the result differ by country?',
        'Britain and the US use different gallons. Each liquid pint is one eighth of its own gallon.',
      ],
      [
        'How much is one US liquid pint in litres?',
        'One US liquid pint holds ' + litres(1, us) + ' litres.',
      ],
      [
        'How many UK pints are in a litre?',
        'A litre is about ' + decimal(1 / uk, 4) + ' UK pints.',
      ],
      [
        'How many ml are in half a pint?',
        'Allow about ' +
          decimal(uk * 500) +
          ' ml for a UK half pint or ' +
          decimal(us * 500) +
          ' ml for a US liquid half pint.',
      ],
    ],
    sources: [weightsAct, nist],
  },
};
