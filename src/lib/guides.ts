import {
  kg,
  ml,
  grams,
  temperature,
  fmt,
  mixed,
  pounds,
  kgPerLb,
  kgPerStone,
  splitStone,
  lbPerStone,
  volumes,
  fluid,
  ounces,
  densities as d,
  absoluteZero,
} from './convert';

const weightText = (text: string) => text.replace(/(\d) (st|lb|kg)\b/g, '$1\u00a0$2');

const monthStart = pounds(12, 4);
const monthEnd = pounds(12, 9);
const formLb = pounds(11, 8);
const boundaryLb = pounds(11, 0);
const changeLb = 3;
const halfStoneLb = pounds(0.5, 0);
const decimalExample = pounds(10.5, 0);
const decimalWeight = 11.5;
const decimalLb = pounds(decimalWeight, 0);
const separateLb = pounds(11, 5);
const raceLb = pounds(9, 7);
const race = splitStone(raceLb);

const nextStone = 9;
const shortBy = 1;
const nextLb = pounds(nextStone, 0);
const halfPoundExample = pounds(11, 3.5);
const half = splitStone(halfPoundExample);
const milk = d.Milk,
  oil = d['Olive oil'],
  flour = d['Wheat flour'];
const g = (n: number) => fmt(grams(n)) + ' g';
const k = (n: number) => fmt(temperature(n).k) + ' K';
const minus = (n: string | number) => String(n).replace(/^-/, '−');
const nist = [
  'NIST · Conversion factors by unit',
  'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8',
];
const fao = [
  'FAO/INFOODS · Density database (PDF)',
  'https://www.fao.org/4/ap815e/ap815e.pdf',
];
type Guide = {
  sections: [heading: string, body: string, index?: number][];
  examples?: string[];
  furtherReading?: {
    heading: string;
    paragraphs?: string[];
    topics?: [title: string, explanation: string][];
  }[];
  faq: [string, string][];
  sources: string[][];
};
export const guides: Record<import('../config').Id, Guide> = {
  stone: {
    sections: [
      [
        'How to convert lbs to stones',
        `Divide the weight in pounds by ${lbPerStone}. Count the whole stones, then write the remainder in pounds.`,
      ],
      [
        'Pounds in stone chart',
        'If a form asks for stone and pounds separately, use the middle column. For a single box that accepts decimals, use the last column.',
        0,
      ],
      [
        'Decimal stone vs stone and pounds',
        weightText(`${fmt(decimalExample / lbPerStone)} st is ${mixed(decimalExample)}. The 0.5 means half a stone. To find the extra pounds, multiply the decimal part by ${lbPerStone} (0.5 × ${lbPerStone} = ${halfStoneLb} lb).`),
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            weightText(`${boundaryLb - changeLb} lb is ${mixed(boundaryLb - changeLb)}`),
            weightText(`${boundaryLb} lb is exactly ${splitStone(boundaryLb).st} st. If you take away ${changeLb} lb, you have ${splitStone(boundaryLb - changeLb).st} full stone and ${lbPerStone} − ${changeLb} = ${lbPerStone - changeLb} lb left over.`),
          ],
          [
            'Comparing two readings a month apart',
            weightText(`If your scales showed ${monthStart} lb (${mixed(monthStart)}) last month and ${monthEnd} lb (${mixed(monthEnd)}) today, the difference is ${monthEnd - monthStart} lb.`),
          ],
          [
            'Filling in a form that asks for kilograms',
            weightText(`If your scales show ${formLb} lb, enter ${fmt(formLb * kgPerLb)} kg. That’s ${formLb} × ${kgPerLb}, rounded to two decimal places.`),
          ],
        ],
      },
      {
        heading: 'How to convert stone back to pounds',
        topics: [
          [
            weightText(`${mixed(halfPoundExample)} is ${halfPoundExample} lb`),
            weightText(`Start with the whole stones. ${half.st} × ${lbPerStone} = ${pounds(half.st, 0)} lb. Then add the extra ${half.rest} lb.`),
          ],
          [
            weightText(`${mixed(nextLb - shortBy)} is ${nextLb - shortBy} lb`),
            weightText(`It’s quicker to count back from ${nextStone} st. That’s ${nextLb} lb, so subtract ${shortBy} lb to get ${nextLb - shortBy} lb.`),
          ],
        ],
      },
      {
        heading: 'Stone, pounds and kilograms',
        paragraphs: [
          weightText(`One pound is exactly ${kgPerLb} kg. One stone weighs ${lbPerStone} times as much, or ${fmt(kgPerStone, 8)} kg.`),
        ],
      },
      {
        heading: 'Where you’ll see stone in the UK',
        paragraphs: [
          weightText(`In British horse racing, ${race.st}-${race.rest} means ${mixed(raceLb)}. It’s the weight of the jockey and their equipment together.`),
        ],
      },
      {
        heading: 'Why results may differ',
        paragraphs: [
          weightText(`For 160 lb, the converter shows ${fmt(160 * kgPerLb)} kg. Your bathroom scales may show ${fmt(160 * kgPerLb, 1)} kg for the same weight if they round to one decimal place.`),
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Pasting units into a numbers-only box',
            'Copy includes the st and lb labels. If the form only accepts numbers, type each figure into its own box.',
          ],
        ],
      },
    ],
    faq: [
      ['How many pounds are in a stone?', weightText(`One stone is exactly ${lbPerStone} lb.`)],
      [
        'What is 100 lb in decimal stone?',
        'Divide 100 by 14. Rounded to four decimal places, that’s ' +
          fmt(100 / lbPerStone, 4) +
          ' st.',
      ],
      [
        'How do I enter a weight under one stone?',
        'If you’re converting back to pounds, press Swap, enter 0 in the stone box and put the whole weight in the pounds box.',
      ],
      [
        'Is 7.2 st the same as 7 st 2 lb?',
        'No. 7.2 st is ' + mixed(pounds(7.2, 0)) + '.',
      ],
      ['What is 150 lb in stone?', '150 lb is ' + mixed(150) + '.'],
      ['What is 280 lb in stone?', weightText(`280 lb is exactly ${splitStone(280).st} st.`)],
      [
        weightText(`Is ${decimalWeight} st the same as ${mixed(separateLb)}?`),
        weightText(`No. ${decimalWeight} st is ${mixed(decimalLb)} (${decimalLb} lb). That’s ${decimalLb - separateLb} lb more than ${mixed(separateLb)}.`),
      ],
      ['How many pounds are in half a stone?', weightText(`Half a stone is ${halfStoneLb} lb.`)],
      [
        'Can I enter decimal pounds?',
        weightText(`Yes. If your scales show ${fmt(146.5)} lb, type ${fmt(146.5)}. You’ll see ${mixed(146.5)}.`),
      ],
      [
        'How do I convert stone and pounds back to pounds?',
        'Multiply the stone figure by 14, then add the extra pounds. For 7 st 2 lb, that’s 7 × 14 + 2 = ' +
          pounds(7, 2) +
          ' lb.',
      ],
    ],
    sources: [
      nist,
      ['British Horseracing Authority · How handicap weights are determined', 'https://www.britishhorseracing.com/races-can-horse-run-handicap-rating/'],
    ],
  },
  liquid: {
    sections: [
      [
        'How much does 1 litre weigh?',
        'A litre of water weighs about ' +
          kg(1, d.Water) +
          ' kg. A litre of milk is slightly heavier at about ' +
          kg(1, milk) +
          ' kg. Olive oil is lighter at about ' +
          kg(1, oil) +
          ' kg per litre.',
      ],
      [
        'Litres to kg by liquid',
        'Your chosen liquid comes first. The weights are estimates based on the density of each liquid.',
        0,
      ],
      [
        'How density changes weight',
        'Density in kg/L tells you how much one litre weighs. Multiply that figure by the number of litres to get the weight in kilograms (kg = L × density).',
      ],
      [
        'UK pints and gallons',
        'A UK pint is ' +
          volumes['UK pint'] +
          ' L and a UK gallon is ' +
          volumes['UK gallon'] +
          ' L. The milk in a four-pint UK bottle weighs about ' +
          fmt(kg(4, milk, 'UK pint')) +
          ' kg. That excludes the weight of the bottle.',
      ],
    ],
    examples: [
      'For 2 L of water, multiply 2 L by ' +
        d.Water +
        ' kg/L to get about ' +
        kg(2, d.Water) +
        ' kg.',
      'A 5 L tin of olive oil contains about ' +
        kg(5, oil) +
        ' kg of oil (5 L × ' +
        oil +
        ' kg/L).',
    ],
    faq: [
      [
        'Can I use the same figure for litres and kilograms?',
        'Only if the liquid has a density of 1 kg/L. Litres measure volume and kilograms measure mass, so check which liquid a conversion chart assumes.',
      ],
      [
        'Does a litre of water weigh exactly 1 kg?',
        'It’s a close estimate. The density of water varies with temperature.',
      ],
      [
        'How much does a litre of milk weigh?',
        'About ' +
          kg(1, milk) +
          ' kg. The exact weight depends partly on the fat content.',
      ],
      [
        'How much does a UK pint of olive oil weigh?',
        'About ' + fmt(kg(1, oil, 'UK pint')) + ' kg.',
      ],
      [
        'How do I convert kilograms back to litres?',
        'Divide the weight in kilograms by the density in kg/L. For example, 2.06 kg of milk fills about ' +
          kg(2.06, milk, 'L', true) +
          ' L. To try it here, choose Milk and press Swap.',
      ],
    ],
    sources: [nist, fao],
  },
  jug: {
    sections: [
      [
        'Grams vs ml explained',
        'Kitchen scales give you the mass of an ingredient in grams. The marks on a measuring jug show its volume in millilitres. The same weight of flour and milk will reach different marks on the jug.',
      ],
      [
        '100 g in ml by ingredient',
        'Your chosen ingredient comes first. In the 100 g row, compare the marks you’d use for milk and flour. Each reading is approximate.',
        0,
      ],
      [
        'How to convert g into ml',
        'Divide the weight in grams by the ingredient’s density in g/ml. The less dense the ingredient, the more room it takes up in the jug.',
      ],
      [
        'Measuring flour in a jug',
        'Use the ml markings on a UK measuring jug. Spoon in the flour gently and level the top. If you tap the jug, the flour settles as air escapes, so the reading drops.',
      ],
    ],
    examples: [
      'If a recipe calls for 100 g of milk, divide 100 by ' +
        milk +
        ' to get about ' +
        fmt(ml(100, milk)) +
        ' ml. That’s just below the 100 ml mark.',
      'For 91.8 g of olive oil, fill the jug to the ' +
        fmt(ml(91.8, oil)) +
        ' ml mark (91.8 ÷ ' +
        oil +
        ').',
    ],
    faq: [
      [
        'What if my ingredient isn’t listed?',
        'Choose Custom and enter its density in g/ml. Then enter the weight from your recipe in grams.',
      ],
      [
        'Why does 100 g of flour take up more room than 100 g of milk?',
        'Air between the grains of flour takes up space in the jug.',
      ],
      [
        'Is 1 g the same as 1 ml?',
        'For water, 1 g takes up about 1 ml. A gram of olive oil takes up about ' +
          fmt(ml(1, oil)) +
          ' ml.',
      ],
      [
        'How do I measure 100 g of milk in a jug?',
        'Set the jug on a flat surface and pour in about ' +
          fmt(ml(100, milk)) +
          ' ml. Check the level at eye height.',
      ],
      [
        'How many ml is 100 g of wheat flour?',
        'About ' +
          fmt(ml(100, flour)) +
          ' ml if you spoon it in loosely. For a more reliable measure, weigh the flour on kitchen scales.',
      ],
      [
        'How do I convert millilitres back to grams?',
        'Multiply the volume in ml by the density in g/ml. For example, 100 ml of olive oil weighs about ' +
          fmt(ml(100, oil, true)) +
          ' g.',
      ],
    ],
    sources: [fao],
  },
  ounce: {
    sections: [
      [
        'How many grams are in an ounce?',
        'One regular ounce (also called an avoirdupois ounce) weighs ' +
          ounces.oz +
          ' g. Choose Regular oz for dry ingredients in a UK recipe.',
      ],
      [
        '5 oz and 28 oz in grams',
        'Using regular ounces, 5 oz is about ' +
          g(5) +
          ' and 28 oz is about ' +
          g(28) +
          '.',
      ],
      [
        'Ounces to grams chart',
        'Both charts use the ounce type you choose. For fluid ounces, the weight also depends on the UK or US measure and the ingredient.',
        0,
      ],
      [
        'Grams to ounces chart',
        'If a packet gives the weight in grams and your recipe uses ounces, look up the packet weight in the first column.',
        1,
      ],
      [
        'Regular, troy and fluid ounces',
        'Regular and troy ounces measure mass. Fluid ounces measure volume. A UK fluid ounce is ' +
          fluid['UK fl oz'] +
          ' ml and a US fluid ounce is ' +
          fluid['US fl oz'] +
          ' ml. To get grams, multiply the volume in ml by the ingredient’s density in g/ml.',
      ],
    ],
    examples: [
      'Half a regular ounce weighs about ' +
        g(0.5) +
        ' (½ × ' +
        ounces.oz +
        ' g).',
      'For 2½ oz, multiply ' +
        ounces.oz +
        ' g by 2.5. That gives about ' +
        g(2.5) +
        '.',
    ],
    faq: [
      [
        'How many ounces are in 100 g?',
        '100 g is about ' + fmt(grams(100, 'oz', 1, true)) + ' regular ounces.',
      ],
      [
        'How do I convert ounces to grams by hand?',
        'Multiply the number of regular ounces by ' +
          ounces.oz +
          '. To go back to ounces, divide the grams by the same number.',
      ],
      [
        'How do I convert a 28 oz pack to grams?',
        'Choose Regular oz and press 28. The pack weighs about ' + g(28) + '.',
      ],
      [
        'Which setting should I use for 5 oz of flour?',
        'Choose Regular oz. You’ll need about ' +
          g(5) +
          ' of flour. The abbreviation fl oz means fluid ounces.',
      ],
      [
        'How does a troy ounce compare with a regular ounce?',
        'A troy ounce weighs ' +
          ounces['troy oz'] +
          ' g, compared with ' +
          ounces.oz +
          ' g for a regular ounce.',
      ],
      [
        'How many grams are in a UK fluid ounce?',
        'A UK fluid ounce of water weighs about ' +
          fmt(grams(1, 'UK fl oz', 1)) +
          ' g. For another ingredient, choose Fluid oz, then UK fl oz and the ingredient.',
      ],
    ],
    sources: [nist, fao],
  },
  heat: {
    sections: [
      [
        'What is 0 °F in kelvin?',
        '0 °F is about ' +
          k(0) +
          ', or ' +
          minus(fmt(temperature(0).c)) +
          ' °C. That’s well below the freezing point of water.',
      ],
      [
        'Fahrenheit to Kelvin chart',
        'At standard atmospheric pressure, water freezes at 32 °F and boils at 212 °F. The first row gives absolute zero.',
        0,
      ],
      [
        'Conversion formula',
        'K = (°F + 459.67) × 5/9. Add 459.67 to the Fahrenheit reading first, then multiply the sum by 5 and divide by 9.',
      ],
      [
        'Absolute zero and negative values',
        'The lowest temperature you can enter is ' +
          minus(absoluteZero) +
          ' °F. That’s absolute zero, or 0 K.',
      ],
    ],
    examples: [
      'Water freezes at 32 °F. In kelvin, that’s (32 + 459.67) × 5/9 = ' +
        k(32) +
        '.',
      'For boiling water at 212 °F, the calculation is (212 + 459.67) × 5/9 = ' +
        k(212) +
        '.',
    ],
    faq: [
      [
        'Can I enter a negative Fahrenheit temperature?',
        'Yes. Use the +/− button if your keypad has no minus sign. The lowest valid reading is ' +
          minus(absoluteZero) +
          ' °F.',
      ],
      [
        'Why do I add 459.67 before multiplying?',
        'Absolute zero is −459.67 °F, so adding 459.67 gives you the number of degrees above absolute zero. A change of 1 °F equals a change of 5/9 of a kelvin.',
      ],
      [
        'What is −40 °F in kelvin?',
        '−40 °F is ' +
          k(-40) +
          '. This is where the Fahrenheit and Celsius scales agree, so the Celsius reading is ' +
          minus(fmt(temperature(-40).c)) +
          ' °C.',
      ],
      [
        'Why is there no degree sign before K?',
        'The SI unit is the kelvin. Its symbol is K, so you write ' +
          k(0) +
          ' without a degree sign.',
      ],
      [
        'How do I convert kelvin back to Fahrenheit?',
        'Press Swap to enter kelvin, or use °F = K × 9/5 − 459.67. For example, 273.15 K equals ' +
          fmt(temperature(273.15, true).f) +
          ' °F.',
      ],
    ],
    sources: [
      [
        'NIST · SI units of temperature',
        'https://www.nist.gov/pml/owm/si-units-temperature',
      ],
      nist,
    ],
  },
};
