import { fluid, ounces } from './convert';
import { guides, nist } from './guides';
import { exact, picks } from './exact';
import { foodNotes, jugDensities } from './jug';
import { type Values, places, weightsAct, type ToolForm } from './toolForm';
const uk = fluid['UK fl oz'],
  us = fluid['US fl oz'];
const examples = (size: number) =>
  [8, 16, 32].map(n => exact(n).times(size).show(2)).join(', ').replace(/, ([^,]+)$/, ' and $1');

export function ounceAmount(raw: string) {
  const text = raw.trim().replace(/[½¼¾⅓⅔⅛⅜⅝⅞]$/, c => ' ' + c.normalize('NFKC')).trim().replace('⁄', '/');
  const parts = /^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(text);
  return parts ? exact(parts[1] || 0).plus(exact(parts[2]).over(parts[3])) : exact(text);
}

function densityFor(v: Values) {
  const message = 'Enter the ingredient density above zero in g/ml.';
  let density;
  try {
    density = exact(v.ingredient === 'Custom' ? v.density : jugDensities[v.ingredient]);
  } catch {
    throw Error(message);
  }
  if (!density.n) throw Error(message);
  return density;
}

export function ounceReading(v: Values) {
  const n = ounceAmount(v.amount);
  const reverse = v.direction === 'reverse';
  const weight = v.mode === 'weight';
  const d = Number(v.places);
  const factor = weight ? exact(ounces.oz).over(densityFor(v)) : exact(uk);
  const a = reverse ? n.over(factor) : n.times(factor);
  const b = weight ? undefined : reverse ? n.over(us) : n.times(us);
  const unit = reverse ? (weight ? ' oz' : ' fl oz') : ' ml';
  const litres = (reverse ? n : a).over(1000).show(d + 3) + ' L';
  const detail = b
    ? (reverse ? litres : 'UK ' + litres + ' · US ' + b.over(1000).show(d + 3) + ' L') +
      '\n1 UK fl oz = ' + uk + ' ml\n1 US fl oz = ' + us + ' ml'
    : litres + '\n1 oz = ' + ounces.oz + ' g\nDensity ≈ ' + densityFor(v).show(6) + ' g/ml';
  return {
    main: a.show(d) + unit,
    american: b ? b.show(d) + unit : '',
    detail,
    note: weight ? foodNotes[v.ingredient] || '' : '',
    key: n.full(false),
    // Store the reduced ratio for repeating decimals. Only the field is rounded.
    swap: { amount: a.full(false), direction: reverse ? 'forward' : 'reverse' },
  };
}

export const chartTitle = (reverse: boolean) =>
  reverse ? 'ml to ounces conversion chart' : 'Ounces to ml conversion chart';

const quantities = [0.5, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 120];
const millilitres = [5, 10, 15, 25, 30, 50, 100, 125, 150, 200, 250, 500, 1000];
export function ounceChart(v: Values) {
  const reverse = v.direction === 'reverse';
  const weight = v.mode === 'weight';
  const food = v.ingredient === 'Custom' ? 'Custom density' : v.ingredient;
  const headers = weight
    ? reverse ? ['Millilitres', food + ' (oz)'] : ['Weight ounces', food + ' (ml)']
    : reverse ? ['Millilitres', 'UK fl oz', 'US fl oz'] : ['Fluid ounces', 'UK (ml)', 'US (ml)'];
  const factors = weight ? [exact(ounces.oz).over(densityFor(v))] : [exact(uk), exact(us)];
  const rows = (reverse ? millilitres : quantities).map(n => [
    n === 0.5 ? '½' : String(n),
    ...factors.map(f => (reverse ? exact(n).over(f) : exact(n).times(f)).show(2)),
  ]);
  return { headers, rows };
}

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
        id: 'ingredient', label: 'More ingredients', kind: 'ingredient',
        value: 'Water', when: { mode: 'weight' },
      },
    ],
    [
      {
        id: 'density',
        label: 'Density (g/ml)',
        value: '',
        when: { mode: 'weight', ingredient: 'Custom' },
      },
    ],
    [{ id: 'amount', label: 'Fluid ounces (fl oz)', value: '1' }],
  ],
  helper: 'Swap uses the UK result as the new input. Both standards are shown.',
  presets: picks([0.5, 1, 8, 12, 20, 120]),
  calculate: ounceReading,
  table: ounceChart({ mode: 'fluid' }),
  guide: {
    sections: [
      ['How to convert ounces to ml', 'To convert fluid ounces to millilitres, multiply the number of ounces by the appropriate conversion factor.'],
      [chartTitle(false), '', 0],
    ],
    furtherReading: [
      {
        heading: 'Fluid ounces vs weight ounces',
        paragraphs: [
          "If a recipe calls for 8 fl oz of milk, you can measure it with a jug. If it calls for 8 oz of flour, you'll need kitchen scales or an ingredient-specific conversion.",
          'Fluid ounces measure volume, while weight ounces measure how heavy something is.',
          'Millilitres = (Ounces × 28.349523125) ÷ Density in g/ml',
        ],
      },
      {
        heading: 'Worked examples',
        topics: [
          ['A UK pint', '20 UK fluid ounces × 28.4130625 = 568.26125 ml.'],
          ['From ml to fluid ounces', 'Divide the millilitres by the conversion factor. For example, 100 ml is about 3.52 UK fl oz.'],
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          ['Packing dry ingredients', 'Pressing flour into a cup changes how much it holds. Use the preparation notes for your ingredient.'],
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
    sources: [weightsAct, nist, ...guides.jug.sources],
  },
};
