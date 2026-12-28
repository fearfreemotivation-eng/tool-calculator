import { kgPerLb, kgPerStone, lbPerStone, pounds } from './convert';
import { decimal } from './measure';
import { mixedWeight, massReading } from './weight';
import type { Exact } from './exact';
import { places, weightsAct, type ToolForm, type Values } from './toolForm';
const kg = (st: number, lb = 0) => decimal(pounds(st, lb) * kgPerLb, 2, true);
const mixed = kg(10, 7);
export function kilosReading(
  { mode, amount, lb, places }: Values,
  source?: Exact,
) {
  const m = massReading(mode, amount, lb, +places, source);
  const reverse = mode === 'kg';
  const whole = m.lb.over(lbPerStone).floor();
  const left = m.lb.minus(whole * BigInt(lbPerStone));
  return {
    main: reverse ? m.mixed : m.kilos,
    detail: m.detail,
    mass: m.lb,
    key: reverse ? m.kg.full(false) : whole + ' st ' + left.full(false) + ' lb',
    swap: reverse
      ? { mode: 'mixed', amount: m.stone, lb: m.left }
      : { mode: 'kg', amount: m.kgInput, lb: '0' },
  };
}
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
      {
        id: 'lb',
        label: 'Pounds (lb)',
        value: '',
        placeholder: '0',
        when: { mode: 'mixed' },
      },
    ],
  ],
  helper:
    'Enter whole stones or choose Decimal stone. Leave pounds blank for 0 lb.',
  calculate: (values) => kilosReading(values),
  table: {
    headers: ['Stone and pounds', 'Kilograms (kg)'],
    rows: Array.from({ length: 25 }, (_, i) => i + 1).flatMap((n) => {
      const row = [mixedWeight(n * lbPerStone, 0), kg(n)];
      return n === 10 ? [row, ['10 st 7 lb', mixed]] : [row];
    }),
  },
  guide: {
    sections: [
      [
        'How to convert stone to kg',
        "If your scales also show pounds, there's one extra step.",
      ],
      [
        'Stone to kg conversion chart',
        'Kilograms are rounded to two decimal places.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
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
        'Enter the pounds as they are. The calculator adds one stone for every 14 lb and shows the remaining pounds. Leave the box blank for 0 lb.',
      ],
      [
        'How many kg is 12 stone?',
        `12 stone is about ${kg(12)} kg, rounded to two decimal places.`,
      ],
    ],
    sources: [weightsAct],
  },
};
