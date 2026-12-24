import { fluid, ounces } from './convert';
import { nist } from './guides';
import { exact, picks } from './exact';
import { places, weightsAct, type ToolForm } from './toolForm';
const uk = fluid['UK fl oz'],
  us = fluid['US fl oz'];
const ml = (n: number, factor = uk) => exact(n).times(factor).full();
const examples = (size: number) =>
  [8, 16, 32].map(n => exact(n).times(size).show(2)).join(', ').replace(/, ([^,]+)$/, ' and $1');
export const fluidOz: ToolForm = {
  rows: [
    [
      {
        id: 'mode',
        label: 'Ounce type',
        value: 'fluid',
        options: { fluid: 'Fluid ounces', weight: 'Weight ounces' },
      },
      places(6, 2),
    ],
    [
      {
        id: 'density',
        label: 'Density (g/ml)',
        value: '',
        when: { mode: 'weight' },
      },
    ],
    [{ id: 'amount', label: 'Fluid ounces (fl oz)', value: '1' }],
  ],
  helper: 'Swap starts with the UK volume and compares both measures.',
  presets: picks([0.5, 1, 8, 12, 20, 120]),
  calculate({ mode, amount, density, direction, places }) {
    const n = exact(amount),
      reverse = direction === 'reverse',
      d = +places;
    if (mode === 'weight') {
      if (!density.trim() || !exact(density).n)
        throw Error('Enter the ingredient density above zero in g/ml.');
      const factor = exact(ounces.oz).over(density);
      const value = reverse ? n.over(factor) : n.times(factor),
        unit = reverse ? ' oz' : ' ml';
      return {
        main: value.show(d) + unit,
        detail:
          'Exact for this density · ' +
          value.full() +
          unit +
          '\n' +
          (reverse ? n : value).over(1000).show(d + 3) +
          ' L',
        swap: {
          amount: value.show(18, false),
          direction: reverse ? 'forward' : 'reverse',
        },
      };
    }
    const a = reverse ? n.over(uk) : n.times(uk),
      b = reverse ? n.over(us) : n.times(us);
    const unit = reverse ? ' fl oz' : ' ml';
    return {
      main: a.show(d) + ' UK' + unit,
      detail:
        b.show(d) +
        ' US' +
        unit +
        '\n' +
        (reverse
          ? n.over(1000).full() + ' L'
          : 'UK ' +
            a.over(1000).show(d + 3) +
            ' L · US ' +
            b.over(1000).show(d + 3) +
            ' L') +
        '\nExact · UK ' +
        a.full() +
        unit +
        ' · US ' +
        b.full() +
        unit,
      key: reverse ? undefined : n.full(),
      swap: {
        amount: a.show(20, false),
        direction: reverse ? 'forward' : 'reverse',
      },
    };
  },
  table: {
    headers: ['fl oz', 'UK ml', 'US ml'],
    rows: [1, 2, 4, 8, 12, 16, 20, 120].map((n) => [
      String(n),
      ml(n),
      ml(n, us),
    ]),
  },
  guide: {
    formula: 'ml = fl oz × ' + uk + ' (UK) or ' + us + ' (US)',
    sections: [
      [
        'Choosing the right ounce',
        'A fluid ounce measures volume. For a weight in ounces, multiply by ' +
          ounces.oz +
          ' to get grams, then divide by the ingredient’s density in g/ml.',
      ],
      [
        'Fluid ounces in millilitres',
        'The same number of US fluid ounces fills a jug a little higher. 8 US fl oz = ' + ml(8, us) + ' ml.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          ['A large UK recipe', '120 UK fl oz = ' + ml(120) + ' ml.'],
          [
            'A UK pint of milk',
            ml(20) + ' ml = ' + exact(ml(20)).over(uk).full() + ' UK fl oz.',
          ],
        ],
      },
      {
        heading: 'From ml to fluid ounces',
        paragraphs: [
          'Divide by the number of millilitres in one fluid ounce. For example, a 100 ml mark is about ' +
            exact(100).over(uk).show(2) +
            ' UK fl oz.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Weighing a liquid',
            'If the recipe says fl oz, use a jug. If it specifies a weight, check the density before using a volume measure.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How do I convert oz to ml?',
        `Multiply UK fluid ounces by ${uk} or US fluid ounces by ${us}. For a weight in ounces, choose Weight ounces and enter the ingredient’s density in g/ml.`,
      ],
      [
        'How many ml are in 1 fluid ounce?',
        `One UK fluid ounce holds about ${exact(uk).show(2)} ml. One US fluid ounce holds about ${exact(us).show(2)} ml. Use the measure from the country the recipe comes from.`,
      ],
      [
        'How many ml are in 8, 16 and 32 fl oz?',
        `In UK fluid ounces, 8, 16 and 32 fl oz come to about ${examples(uk)} ml respectively. The same amounts in US fluid ounces give about ${examples(us)} ml.`,
      ],
      [
        'How many fluid ounces are in a pint?',
        'A UK pint contains 20 UK fluid ounces. A US liquid pint contains 16 US fluid ounces. Those two pint marks represent different volumes, so use the same standard throughout the recipe.',
      ],
      [
        'How do I convert ml back to fluid ounces?',
        'Press Swap and enter millilitres. You’ll see both the UK and US readings. The UK fluid ounce is smaller, so you need more of them for the same volume.',
      ],
    ],
    sources: [weightsAct, nist],
  },
};
