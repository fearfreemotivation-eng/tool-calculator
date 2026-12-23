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
  fahrenheitRatio,
  kelvinAtZeroC,
} from './convert';

const weightText = (text: string) => text.replace(/(\d) (st|lb|kg|L|ml|g|oz|fl oz|K|°F|°C)\b/g, '$1\u00a0$2');
const oilKg = kg(2, d['Olive oil']);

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
const zeroCInF = Math.round(temperature(kelvinAtZeroC, true).f);
const degreesRatio = `${fahrenheitRatio.numerator}/${fahrenheitRatio.denominator}`;
const minus = (n: string | number) => String(n).replace(/^-/, '−');
export const nist = [
  'NIST · Conversion factors by unit',
  'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8',
];
const fao = [
  'FAO/INFOODS · Density database (PDF)',
  'https://www.fao.org/4/ap815e/ap815e.pdf',
];
export type Guide = {
  formula?: string;
  sections: [heading: string, body: string, index?: number][];
  furtherReading: {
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
        'How to convert litres to kilograms',
        weightText(`Density tells you how much one litre weighs. A litre of water weighs about ${kg(1, d.Water)} kg. For milk it’s about ${kg(1, milk)} kg and for olive oil about ${fmt(kg(1, oil), 3)} kg.`),
      ],
      [
        'Litres to kg by liquid',
        'Your chosen liquid comes first. Read across a row to compare the same volume of each liquid.',
        0,
      ],
    ],
    formula: 'kg = L × density in kg/L',
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A four-pint UK bottle of milk',
            weightText(`Four UK pints are about ${fmt(4 * volumes['UK pint'])} L. At ${milk} kg/L, the milk weighs about ${fmt(kg(4, milk, 'UK pint'))} kg.`),
          ],
          [
            weightText('A 5 L tin of olive oil'),
            weightText(`Multiply 5 by ${oil} to get about ${fmt(kg(5, oil))} kg of oil. That excludes the tin.`),
          ],
        ],
      },
      {
        heading: 'How to convert kg back to litres',
        paragraphs: [weightText(`Set the volume unit to L, choose Olive oil and tap Swap. Enter ${fmt(oilKg, 3)} kg and you’ll get ${fmt(kg(oilKg, oil, 'L', true))} L.`)],
      },
      {
        heading: 'Common mistakes',
        topics: [
          ['Entering pints as litres', 'If the bottle says UK pints, choose UK pint before typing the number on the label.'],
          ['Using the water setting for oil', weightText(`Using the water setting for 1 litre of olive oil overestimates its weight by about ${fmt((kg(1, d.Water) - kg(1, oil)) * 1000)} g.`)],
        ],
      },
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
        'How to convert grams to ml',
        'Density tells you how much each millilitre weighs. The lighter each millilitre is, the more room the same weight takes up in your jug.',
      ],
      [
        '100 g in ml by ingredient',
        weightText('Your chosen ingredient comes first. Read across the 100 g row to compare the levels you’d see in a measuring jug.'),
        0,
      ],
    ],
    formula: 'ml = grams ÷ density in g/ml',
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            weightText('250 g of milk'),
            weightText(`Divide 250 by ${milk} to get about ${fmt(ml(250, milk))} ml. That’s just below the 250 ml mark.`),
          ],
          [
            weightText('50 g of olive oil'),
            weightText(`Divide 50 by ${oil} to get about ${fmt(ml(50, oil))} ml. That’s a little above the 50 ml mark.`),
          ],
        ],
      },
      {
        heading: 'How to convert ml back to grams',
        paragraphs: [weightText(`If your recipe gives milk in ml and you have scales, select Milk and tap Swap. For 150 ml, weigh out about ${fmt(ml(150, milk, true))} g.`)],
      },
      {
        heading: 'Common mistakes',
        topics: [
          ['Packing flour into the jug', 'Spoon the flour in loosely. Tapping the jug makes the flour settle, so the same weight sits lower.'],
          ['Reading the wrong scale', 'If your jug has both ml and fl oz markings, use the ml side for these results.'],
        ],
      },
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
        'How to convert ounces to grams',
        'Regular and troy ounces measure weight. A troy ounce is heavier. Fluid ounces measure volume, so select UK or US and choose the ingredient.',
      ],
      [
        'Ounces to grams chart',
        'Both charts follow your ounce setting. For fluid ounces, the grams column shows the ingredient you’ve chosen.',
        0,
      ],
      [
        'Grams to ounces chart',
        'Find the weight on your packet in the first column and read across for the amount in ounces.',
        1,
      ],
    ],
    formula: 'Grams = ounces × grams per ounce',
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A recipe that calls for 2½ oz of butter',
            weightText(`Choose Regular oz and enter 2 1/2. That gives ${g(2.5)}, or about ${fmt(grams(2.5), 0)} g on scales that show whole grams.`),
          ],
          [
            'A troy ounce of silver',
            weightText(`Choose Troy oz and enter 1. The converter shows ${fmt(grams(1, 'troy oz'))} g, about ${fmt(grams(1, 'troy oz') - grams(1))} g more than a regular ounce.`),
          ],
          [
            weightText('8 fl oz of milk in a UK or US recipe'),
            weightText(`For 8 UK fl oz, weigh out about ${fmt(grams(8, 'UK fl oz', milk))} g of milk. For 8 US fl oz, use about ${fmt(grams(8, 'US fl oz', milk))} g.`),
          ],
        ],
      },
      {
        heading: 'How to convert grams back to ounces',
        paragraphs: [weightText(`Choose Regular oz and tap Swap. A ${fmt(250)} g block of butter comes to about ${fmt(grams(250, 'oz', 1, true))} oz.`)],
      },
      {
        heading: 'Common mistakes',
        topics: [
          ['Assuming a liquid means fl oz', 'Check the label on the bottle. Choose Regular oz for a weight marked oz and Fluid oz for a volume marked fl oz.'],
          ['Mixing up UK and US measures', weightText(`A UK fluid ounce holds about ${fmt(fluid['UK fl oz'])} ml. A US fluid ounce holds about ${fmt(fluid['US fl oz'])} ml.`)],
        ],
      },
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
        'How to convert Fahrenheit to kelvin',
        `F is your Fahrenheit reading. Subtract ${zeroCInF} and multiply by ${degreesRatio} to get Celsius. Add ${kelvinAtZeroC} to get kelvin.`,
      ],
      [
        'Fahrenheit to Kelvin chart',
        weightText(`The first row shows absolute zero. At standard atmospheric pressure, water freezes at ${zeroCInF} °F and boils at ${fmt(temperature(kelvinAtZeroC + 100, true).f)} °F.`),
        0,
      ],
    ],
    formula: `K = (F − ${zeroCInF}) × ${degreesRatio} + ${kelvinAtZeroC}`,
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            weightText(`0 °F is about ${k(0)}`),
            weightText(`Subtracting ${zeroCInF} gives −${zeroCInF}. Multiply by ${degreesRatio} to get about ${minus(fmt(temperature(0).c))} °C, then add ${kelvinAtZeroC}.`),
          ],
          [
            weightText(`68 °F is ${k(68)}`),
            weightText(`For a room at 68 °F, start with 68 − ${zeroCInF} = ${68 - zeroCInF}. Multiplying by ${degreesRatio} gives ${fmt(temperature(68).c)} °C. Add ${kelvinAtZeroC} to get ${k(68)}.`),
          ],
        ],
      },
      {
        heading: 'How to convert kelvin back to Fahrenheit',
        paragraphs: [weightText(`Tap Swap and enter 300 K. The main result shows ${fmt(temperature(300, true).f)} °F, with ${fmt(temperature(300, true).c)} °C underneath.`)],
      },
      {
        heading: 'Common mistakes',
        topics: [
          ['Skipping the brackets', `Subtract ${zeroCInF} from the whole Fahrenheit reading before you multiply. Otherwise only the ${zeroCInF} gets multiplied by ${degreesRatio}.`],
          ['Rounding Celsius too soon', `Keep the decimal places until you’ve added ${kelvinAtZeroC}. Round only the final answer.`],
        ],
      },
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
