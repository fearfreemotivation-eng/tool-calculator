import { exact, picks } from './exact';
import { mlReading, cupTable, mlPresets } from './cupMeasures';
import { cupSources, customary, metric } from './cups';
import { places, type ToolForm } from './toolForm';
const label = 240;
const digits = places(6, 4);
delete digits.options!['0'];
delete digits.options!['1'];
const third = exact(metric).over(3);
const example = exact(80);
export const mlCups: ToolForm = {
  rows: [
    [
      {
        id: 'basis',
        label: 'Cup size',
        value: 'metric',
        options: {
          metric: 'Metric (250 ml)',
          label: 'US label (240 ml)',
          us: 'US customary (236.59 ml)',
          custom: 'Custom',
        },
      },
      digits,
    ],
    [
      {
        id: 'custom',
        label: 'Millilitres per cup',
        value: '',
        when: { basis: 'custom' },
      },
    ],
    [{ id: 'amount', label: 'Millilitres (ml)', value: '80' }],
  ],
  helper: 'Match the cup size to the recipe or measuring jug.',
  presets: picks(mlPresets),
  calculate: (v) => mlReading(v),
  table: cupTable(false),
  guide: {
    formula: 'Cups = Millilitres ÷ Millilitres per cup',
    sections: [
      [
        'How to convert ml to cups',
        "Imagine your recipe calls for 125 ml of milk and you're using a 250 ml measuring cup.",
      ],
      [
        'ml to cups conversion chart',
        'Decimal values are rounded to four places where needed.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Cups back to ml',
        paragraphs: [
          'Multiply the number of cups by the selected volume. Swap keeps the exact fraction for the return calculation.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Assuming every UK recipe uses the same cup',
            'Check the capacity stamped on your measuring cup against the size in the recipe.',
          ],
          [
            'Treating a rounded scoop as exact',
            'For baking, use the stated volume if the nearest scoop holds too much or too little.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How many ml are in a cup?',
        `A metric cup holds ${metric} ml. A US customary cup holds ${customary.full()} ml, and US nutrition labels use ${label} ml. Check the recipe or measuring cup before choosing a size.`,
      ],
      [
        'How do I convert ml to cups?',
        `Divide the millilitres by the size of one cup in ml. For example, divide by ${metric} for metric cups. To go back to ml, press Swap and enter the number of cups or a fraction such as 1/3.`,
      ],
      [
        'How many cups is 100 ml?',
        `100 ml is ${100 / metric} of a ${metric} ml metric cup. With a US customary cup of about ${customary.show(2)} ml, it comes to roughly ${exact(100).over(customary).show(3)} of a cup.`,
      ],
      [
        'How many cups is 500 ml?',
        `500 ml fills exactly ${500 / metric} metric cups of ${metric} ml each. For a US recipe, you’ll need just over two US customary cups (about ${exact(500).over(customary).show(3)} cups at ${customary.show(2)} ml each).`,
      ],
      [
        'Is 80 ml a third of a metric cup?',
        `It’s ${example.over(metric).full()} of a ${metric} ml metric cup. A third of that cup is about ${third.show(2)} ml. You get exactly 80 ml for a third of a ${label} ml US label cup.`,
      ],
    ],
    sources: [
      ...cupSources,
      [
        'US FDA · Household measures on food labels',
        'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/guidance-industry-guidelines-determining-metric-equivalents-household-measures',
      ],
    ],
  },
};
