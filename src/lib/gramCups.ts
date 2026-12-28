import { exact, picks, type Exact } from './exact';
import { cupAmounts, cupSources, customary, metric, fraction } from './cups';
import { foodGroups, jugDensities } from './jug';
import type { ToolForm, Values } from './toolForm';

// Recipe weights are source quantities, not rounded densities.
export const ingredients: Record<string, number> = {
  'Plain flour': 120,
  'Granulated sugar': 198,
  'Packed brown sugar': 213,
  'Unsifted icing sugar': 113,
  Butter: 113 * 2,
  'Caster sugar': 190,
  'Self-raising flour': 113,
  'Cocoa powder': 42 * 2,
  'Rolled oats': 89,
  'Table salt': 18 * 16,
};
const aliases: Record<string, string> = {
  'Wheat flour': 'Plain flour',
  'Soft brown sugar': 'Packed brown sugar',
  'Icing sugar': 'Unsifted icing sugar',
};
export const groups = Object.entries(foodGroups).map(([group, names]) => ({
  group,
  names: names.map((n) => aliases[n] ?? n),
}));
export const quickIngredients = {
  Flour: 'Plain flour',
  Sugar: 'Granulated sugar',
  Butter: 'Butter',
  Milk: 'Milk',
  Water: 'Water',
};
const flour = 'Plain flour',
  sugar = 'Granulated sugar';
const cups = (g: number, name = flour) => exact(g).over(ingredients[name]);
const defaults = { ingredient: flour, basis: 'metric', custom: '' };
export const gramPresets = [50, 100, 125, 150, 200, 250];
const weights = [30, 50, 60, 90, 100, 120, 125, 150, 180, 200, 240, 250, 300];
const portions = [
  [1, 8],
  [1, 4],
  [1, 3],
  [3, 8],
  [1, 2],
  [5, 8],
  [2, 3],
  [3, 4],
  [7, 8],
  [1, 1],
  [3, 2],
  [2, 1],
  [5, 2],
];

export function gramSize(v: Values) {
  if (v.basis === 'custom') {
    const g = exact(v.custom);
    if (!g.n) throw Error('Enter a cup weight above zero.');
    return g;
  }
  const name = v.ingredient;
  if (!groups.some((g) => g.names.includes(name)))
    throw Error('Choose an ingredient from the list.');
  const volume = v.basis === 'metric' ? exact(metric) : customary;
  return ingredients[name]
    ? exact(ingredients[name]).times(volume).over(customary)
    : volume.times(jugDensities[name]);
}
function cupText(n: Exact) {
  const label = fraction(n, true);
  return label.includes('⁄') ? n.show(4, false) : label;
}
function unit(n: Exact) {
  return n.n > 0n && n.n <= n.d ? ' cup' : ' cups';
}
export function gramReading(v: Values, previous?: Values) {
  const size = gramSize(v);
  const reverse = v.direction === 'reverse';
  const original = previous && cupAmounts(previous, gramSize(previous), 'g');
  const source = original && (reverse ? original.cups : original.quantity);
  const { cups, quantity, closest, delta } = cupAmounts(v, size, 'g', source);
  const raw = cupText(cups);
  const decimal = cups.show(4, false);
  const practical = raw !== decimal;
  const main = reverse
    ? quantity.show(4) + ' g'
    : raw + (practical ? unit(cups) : raw === '1' ? ' cup' : ' cups');
  const isSource =
    (v.basis === 'us' && ingredients[v.ingredient]) ||
    (v.basis === 'metric' && v.ingredient === 'Golden syrup');
  const detail = [
    (v.basis === 'custom' ? 'Custom' : v.ingredient) +
      ' · ' +
      (!isSource && v.basis !== 'custom' ? 'Estimated ' : '') +
      size.show(2) +
      ' g per cup',
  ];
  if (!reverse && practical && cups.n % cups.d) detail.push(decimal + ' cups');
  const diff = delta.n < 0n ? quantity.minus(closest.times(size)) : delta;
  if (
    !reverse &&
    !practical &&
    closest.n &&
    diff.n &&
    diff.times(10).minus(quantity).n <= 0n &&
    diff.times(20).minus(size).n <= 0n
  ) {
    detail.push(
      '≈ ' +
        fraction(closest, true) +
        unit(closest) +
        ' · ' +
        diff.show(2) +
        ' g ' +
        (delta.n > 0n ? 'over' : 'short'),
    );
  }
  return {
    main,
    detail: detail.join('\n'),
    size,
    cups,
    quantity,
    key: reverse ? fraction(cups, true) : quantity.full(false),
    generated: reverse ? quantity.show(4, false) : raw,
    swap: {
      direction: reverse ? 'forward' : 'reverse',
      amount: reverse ? quantity.show(20, false) : cups.full(false),
    },
  };
}
export function gramTable(reverse: boolean, size?: Exact) {
  return {
    headers: reverse ? ['Cups', 'Grams (g)'] : ['Grams (g)', 'Cups'],
    rows: reverse
      ? portions.map(([n, d]) => {
          const portion = exact(n).over(d);
          return [
            fraction(portion, true),
            size ? portion.times(size).show(4) : '—',
          ];
        })
      : weights.map((g) => [
          String(g),
          size ? cupText(exact(g).over(size)) : '—',
        ]),
  };
}
export function gramIntro(v: Values, size?: Exact) {
  const basis =
    v.basis === 'custom'
      ? 'Custom grams per cup'
      : v.ingredient +
        ' · ' +
        (v.basis === 'us'
          ? 'US customary cup (236.59 ml)'
          : 'Metric cup (250 ml)');
  if (!size) return 'Enter a positive weight per cup to see the custom chart.';
  const source =
    v.basis === 'custom'
      ? 'Your measurement'
      : ingredients[v.ingredient]
        ? v.basis === 'us'
          ? 'King Arthur recipe weight'
          : 'Estimate from the King Arthur US recipe weight'
        : v.ingredient === 'Golden syrup' && v.basis === 'metric'
          ? 'Australian metric recipe weight'
          : 'Estimate from ingredient density';
  return (
    basis +
    '. ' +
    source +
    ' · ' +
    size.show(4) +
    ' g per cup. Decimal values are rounded to four places where needed.'
  );
}
export const gramCups: ToolForm = {
  rows: [
    [
      {
        id: 'ingredient',
        label: 'More ingredients',
        kind: 'ingredient',
        value: flour,
      },
    ],
    [
      {
        id: 'basis',
        label: 'Cup size',
        value: 'metric',
        options: {
          metric: 'Metric cup (250 ml)',
          us: 'US customary cup (236.59 ml)',
          custom: 'Custom grams per cup',
        },
      },
    ],
    [
      {
        id: 'custom',
        label: 'Grams per cup',
        value: '',
        when: { basis: 'custom' },
      },
    ],
    [{ id: 'amount', label: 'Grams (g)', value: '120' }],
  ],
  helper:
    'Check the size marked on your measuring cup or specified in your recipe.',
  presets: picks(gramPresets),
  calculate: (v) => gramReading(v),
  table: gramTable(false, gramSize(defaults)),
  guide: {
    formula: 'Cups = Grams ÷ Grams per cup',
    sections: [
      [
        'How to convert grams to cups',
        'Imagine your recipe calls for 180 g of plain flour and your measuring cup holds 120 g of flour.',
      ],
      [
        'Grams to cups conversion chart',
        gramIntro(defaults, gramSize(defaults)),
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Cups back to grams',
        paragraphs: [
          'Multiply the number of cups by the weight of one cup. Swap keeps the ingredient and cup size.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Rounding too early',
            'Use the decimal result if a nearby fraction would change the amount you need. Swap retains the original measurement.',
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
      [
        'FAO/INFOODS · Density database (PDF)',
        'https://www.fao.org/4/ap815e/ap815e.pdf',
      ],
      [
        'Australian Women’s Weekly · Golden syrup weight',
        'https://www.womensweeklyfood.com.au/foodie-facts/cup-grams-ingredient-weight-conversion-1315/',
      ],
      [
        'Australian Women’s Weekly · Cup sizes',
        'https://www.womensweeklyfood.com.au/how-to/measurement-conversions-1313/',
      ],
      [
        'Anton Paar · Blended flower honey at 20 °C',
        'https://wiki.anton-paar.com/ca-en/flower-honey-blended/',
      ],
      [
        'Neagu et al. · Deodorised sunflower oil at 20 °C (Table 2)',
        'https://sciendo.com/2/v2/download/article/10.2478/auoc-2014-0013.pdf#page=2',
      ],
    ],
  },
};
