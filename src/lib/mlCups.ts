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
        'How do I convert 80 ml to cups?',
        'Divide 80 by the volume of your cup in millilitres.',
      ],
      [
        'What is 80 ml in cups for a UK recipe?',
        'For a 250 ml cup it’s ' +
          example.over(metric).full() +
          ' cup. A UK recipe can use a different cup size.',
      ],
      [
        'Is 80 ml exactly one third of a cup?',
        'Yes for a 240 ml cup. For a metric cup, a third is just over 80 ml.',
      ],
      [
        'How many millilitres are in a US cup?',
        'US customary measures use ' +
          customary.full() +
          ' ml per cup. US nutrition labels use 240 ml.',
      ],
      [
        'Is 250 ml always one cup?',
        'Only when the recipe defines one cup as 250 ml.',
      ],
      [
        'How do I convert cups back to ml?',
        'Choose Swap and enter the number of cups. You can type a fraction such as 1/3.',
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
