import { exact, picks } from './exact';
import { cupResult, cupSources, customary, metric, fraction } from './cups';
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
          us: 'US customary (236.5882365 ml)',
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
  presets: picks([60, 80, 125, 240, 250]),
  calculate(v) {
    const factor =
      v.basis === 'us'
        ? customary
        : exact(
            v.basis === 'metric'
              ? metric
              : v.basis === 'label'
                ? label
                : v.custom,
          );
    const result = cupResult(v, factor, 'ml');
    return { ...result, key: v.basis === 'custom' ? undefined : result.key };
  },
  table: {
    headers: [
      'ml',
      'Metric cups (250 ml)',
      'US label cups (240 ml)',
      'US customary cups',
    ],
    rows: [30, 60, 80, 120, 125, 240, 250].map((n) => [
      String(n),
      exact(n).over(metric).full(),
      fraction(exact(n).over(label)),
      exact(n).over(customary).show(4),
    ]),
  },
  guide: {
    formula: 'Cups = millilitres ÷ millilitres per cup',
    sections: [
      [
        'Finding the right cup',
        'A metric cup holds 250 ml. US nutrition labels use 240 ml and a US customary cup holds ' +
          customary.full() +
          ' ml.',
      ],
      [
        'Comparing cup sizes',
        'The US customary column is rounded to four decimal places. The other two columns give exact amounts.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A metric cup',
            '80 ÷ 250 = ' + example.over(metric).full() + ' cup.',
          ],
          [
            'A US nutrition label',
            '80 ÷ 240 = ' + fraction(example.over(label)) + ' cup.',
          ],
          [
            'Using a third-cup scoop',
            'One third of a metric cup holds about ' +
              third.show(2) +
              ' ml. That’s ' +
              third.minus(example).show(2) +
              ' ml over 80 ml.',
          ],
        ],
      },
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
            'Check the author’s cup size. If the recipe gives millilitres, use the scale on a jug.',
          ],
          [
            'Treating a rounded scoop as exact',
            'The ≈ symbol marks a nearby measure. The difference tells you how much to add or remove.',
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
