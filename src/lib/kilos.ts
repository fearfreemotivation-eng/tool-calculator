import { kgPerLb, kgPerStone, lbPerStone, parse, pounds } from './convert';
import { decimal, parts } from './measure';
import { mixedWeight } from './weight';
import { places, weightsAct, type ToolForm } from './toolForm';
const kg = (st: number, lb = 0) => decimal(pounds(st, lb) * kgPerLb, 2, true);
const mixed = kg(10, 7);
export const kilos: ToolForm = {
  rows: [
    [
      {
        id: 'mode',
        label: 'Input',
        value: 'mixed',
        options: {
          mixed: 'Stone and lb',
          decimal: 'Decimal stone',
          kg: 'Kilograms',
        },
      },
      places(4, 2),
    ],
    [
      { id: 'amount', label: 'Stone (st)', value: '10' },
      { id: 'lb', label: 'Pounds (lb)', value: '7', when: { mode: 'mixed' } },
    ],
  ],
  helper: 'Use whole stones with less than 14 lb, or choose decimal stone.',
  calculate({ mode, amount, lb, places }) {
    const n = parse(amount),
      rest = mode === 'mixed' ? parse(lb) : 0,
      d = +places;
    if (
      n < 0 ||
      rest < 0 ||
      rest >= lbPerStone ||
      (mode === 'mixed' && !Number.isInteger(n))
    )
      throw Error(
        mode === 'mixed'
          ? 'Use whole stones and less than 14 lb. For 10.5 st, choose Decimal stone.'
          : 'Enter a non-negative weight with whole stones and 0 to under 14 lb in mixed mode.',
      );
    const reverse = mode === 'kg';
    const total = reverse ? n / kgPerLb : pounds(n, rest);
    const [whole, left] = parts(total, lbPerStone, 12);
    return {
      main: reverse
        ? mixedWeight(total, d)
        : decimal(total * kgPerLb, d) + ' kg',
      detail:
        decimal(total, d) +
        ' lb total · ' +
        decimal(total / lbPerStone, d) +
        ' st',
      key: reverse ? undefined : mixedWeight(total, 12),
      swap: reverse
        ? { mode: 'mixed', amount: whole, lb: left }
        : {
            mode: 'kg',
            amount: (total * kgPerLb).toLocaleString('en-GB', {
              useGrouping: false,
              maximumSignificantDigits: 17,
            }),
            lb: '0',
          },
    };
  },
  table: {
    headers: ['Stone and pounds', 'Kilograms (kg)'],
    rows: [8, 9, 10, 10.5, 11, 12, 14, 16, 20].map((n) => [
      mixedWeight(n * lbPerStone, 0),
      kg(n),
    ]),
  },
  guide: {
    formula: 'kg = (14 × st + lb) × ' + kgPerLb,
    sections: [
      [
        'From a scale reading to kilograms',
        '1 st = 14 lb = ' +
          decimal(kgPerStone, 8) +
          ' kg. Count the pounds in the whole stones first, then add the pounds on the dial.',
      ],
      ['Common UK weights', 'Kilograms are rounded to two decimal places.', 0],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            '10 st 7 lb',
            'The extra 7 lb makes half a stone. That gives ' +
              pounds(10, 7) +
              ' lb in all, or about ' +
              mixed +
              ' kg.',
          ],
          [
            '10.7 st',
            'Here the fraction is seven tenths of a stone, or ' +
              decimal(pounds(0.7, 0)) +
              ' lb. The full weight is about ' +
              kg(10.7) +
              ' kg.',
          ],
        ],
      },
      {
        heading: 'Kilograms back to stone',
        paragraphs: [
          'Divide by ' +
            kgPerLb +
            ' to get pounds. Each group of 14 gives one whole stone. Swap shows any pounds left over.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Reading the decimal point as a separator',
            'Check the unit on your scales. For 10 st 7 lb, enter 10 and 7 separately or type 10.5 in decimal mode.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How many kg are in one stone?',
        `One stone is exactly ${decimal(kgPerStone, 8)} kg. Multiply a decimal stone reading by that figure to get kilograms, or divide kilograms by the same figure to work back to decimal stone.`,
      ],
      [
        'How do I convert stone and pounds to kg?',
        `Multiply the stones by 14, add the pounds and multiply the total by ${kgPerLb}. For 10 st 7 lb that gives about ${mixed} kg. Use the separate pounds box for the 7.`,
      ],
      [
        'Is 10.7 stone the same as 10 stone 7 pounds?',
        `No. The decimal part is a fraction of a stone. Here 0.7 stone means ${decimal(pounds(0.7, 0), 1)} lb, which is 2.8 lb more than 7 lb. Use decimal stone only when your scales show a single decimal reading.`,
      ],
      [
        'What if I have 14 pounds or more?',
        'Carry each complete group of 14 lb into the stones box. Mixed entries need whole stones and fewer than 14 extra pounds. To go back from kg, select Kilograms and read the two parts separately.',
      ],
      [
        'Is it better to weigh yourself in kg or stone?',
        'Either is fine. Kilograms and stone measure the same thing. If you keep a record, using the same unit each time makes it easier to compare readings.',
      ],
    ],
    sources: [weightsAct],
  },
};
