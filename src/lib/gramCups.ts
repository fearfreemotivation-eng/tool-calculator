import { exact } from './exact';
import { cupResult, cupSources, customary, metric, fraction } from './cups';
import type { ToolForm } from './toolForm';
export const ingredients: Record<string, number> = {
  'Plain flour': 120,
  'Granulated sugar': 198,
  'Packed brown sugar': 213,
  'Unsifted icing sugar': 113,
  Butter: 113 * 2,
};
const flour = 'Plain flour',
  sugar = 'Granulated sugar';
const cups = (g: number, name = flour) => exact(g).over(ingredients[name]);
const sample: [string, number][] = [
  [flour, 60],
  [flour, 120],
  [sugar, 198],
  ['Packed brown sugar', 213],
  ['Unsifted icing sugar', 113],
  ['Butter', 113],
];
export const gramCups: ToolForm = {
  rows: [
    [
      {
        id: 'ingredient',
        label: 'Find an ingredient',
        kind: 'ingredient',
        value: flour,
        when: { basis: 'us metric' },
      },
    ],
    [
      {
        id: 'basis',
        label: 'Cup basis',
        value: 'us',
        options: {
          us: 'US recipe chart (King Arthur)',
          metric: 'Metric (250 ml estimate)',
          custom: 'Custom grams per cup',
        },
      },
      {
        id: 'custom',
        label: 'Grams per cup',
        value: '',
        when: { basis: 'custom' },
      },
    ],
    [{ id: 'amount', label: 'Grams (g)', value: '120' }],
  ],
  helper: 'Level flour and pack brown sugar before measuring.',
  calculate(v) {
    const name = Object.keys(ingredients).find(
      (k) => k.toLowerCase() === v.ingredient.trim().toLowerCase(),
    );
    if (!name && v.basis !== 'custom')
      throw Error('Choose an ingredient from the list.');
    const weight = exact(v.basis === 'custom' ? v.custom : ingredients[name!]);
    const factor =
      v.basis === 'metric' ? weight.times(metric).over(customary) : weight;
    const result = cupResult(v, factor, 'g');
    return {
      ...result,
      key: v.basis === 'us' && result.key ? name + '|' + result.key : undefined,
      detail:
        result.detail +
        '\n' +
        (v.basis === 'metric' ? 'Estimated ' : '') +
        factor.show(2) +
        ' g per cup',
    };
  },
  table: {
    headers: ['Ingredient', 'Grams', 'US recipe cups'],
    rows: sample.map(([name, g]) => [name, String(g), fraction(cups(g, name))]),
  },
  guide: {
    formula: 'Cups = grams ÷ grams per cup',
    sections: [
      [
        'Measuring by ingredient',
        'Choose the ingredient you weighed. For a metric estimate, multiply its US chart weight by 250 and divide by ' +
          customary.full() +
          '. This assumes the same packing.',
      ],
      [
        'King Arthur recipe weights',
        'Weights vary with packing. The chart uses level plain flour, packed brown sugar and unsifted icing sugar.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'Plain flour',
            '180 g of plain flour fills ' +
              fraction(cups(180), true) +
              ' US recipe cups.',
          ],
          [
            'White sugar',
            '99 g of granulated sugar fills ' +
              fraction(cups(99, sugar)) +
              ' cup.',
          ],
          [
            'Two 100 g portions',
            '100 g of flour takes about ' +
              cups(100).show(4) +
              ' cup. The same weight of granulated sugar takes about ' +
              cups(100, sugar).show(4) +
              ' cup.',
          ],
        ],
      },
      {
        heading: 'Cups back to grams',
        paragraphs: [
          'Multiply the number of cups by the weight of one cup. Swap keeps the ingredient and cup basis.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Scooping flour straight from the bag',
            'A scoop can compact the flour. Spoon it into the cup and level the top.',
          ],
          [
            'Rounding too early',
            'The nearest eighth is a practical measure. Check the gram difference before you round a baking quantity.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How do I convert grams to cups?',
        'Divide the weight in grams by the weight of one cup of that ingredient. If the recipe gives a figure in grams per cup, use it. Level the flour or pack the brown sugar as the recipe directs.',
      ],
      [
        'How many cups is 200 g of flour?',
        `200 g of plain flour fills about ${cups(200).show(2)} US customary cups. That assumes ${ingredients[flour]} g per cup of about ${customary.show(2)} ml. Packing the flour down means the same weight fills less of the cup.`,
      ],
      [
        'How many grams are in 3/4 cup?',
        `Three quarters of a US customary cup holds about ${ingredients[flour] * 0.75} g of plain flour or ${ingredients[sugar] * 0.75} g of granulated sugar. A full cup is about ${customary.show(2)} ml. Spoon the flour in loosely and level the top.`,
      ],
      [
        'What cup size do UK recipes use?',
        `Check the measuring notes first. A metric cup holds ${metric} ml, while a US customary cup holds about ${customary.show(2)} ml. If the author specifies a weight per cup, use that directly.`,
      ],
      [
        'How do I convert cups back to grams?',
        'Select your ingredient and cup size, press Swap and enter the number of cups. Weigh out the gram result if you need more precision than the nearest eighth of a cup.',
      ],
    ],
    sources: [
      [
        'King Arthur Baking · Ingredient weight chart',
        'https://www.kingarthurbaking.com/learn/ingredient-weight-chart',
      ],
      ...cupSources,
    ],
  },
};
