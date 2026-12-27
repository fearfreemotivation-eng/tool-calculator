import { stoneTitle, stoneChartHelp } from './stone';
import { heatFormula, heatTitle } from './heat';
import {
  kg,
  ml,
  grams,
  temperature,
  fmt,
  mixed,
  pounds,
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

import { chartTitle } from './jug';

const weightText = (text: string) => text.replace(/(\d) (st|lb|kg|L|ml|g|oz|fl oz|K|°F|°C)\b/g, '$1\u00a0$2');
const oilKg = kg(2, d['Olive oil']);

const monthStart = pounds(12, 4);
const monthEnd = pounds(12, 9);
const boundaryLb = pounds(11, 0);
const changeLb = 3;
const halfStoneLb = pounds(0.5, 0);
const decimalExample = pounds(10.5, 0);
const decimalWeight = 11.5;
const decimalLb = pounds(decimalWeight, 0);
const separateLb = pounds(11, 5);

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
        'Start with the nearest multiple of 14 below your weight. For 150 lb, ten stone accounts for 140 lb. That leaves 10 lb, so the answer is 10 st 10 lb.',
      ],
      [
        stoneTitle(false),
        stoneChartHelp(false),
        0,
      ],
    ],
    formula: 'Decimal stone = Pounds ÷ 14',
    furtherReading: [
      {
        heading: 'Common pounds to stone conversions',
        topics: [
          ['What is 100 lb in stone?', '100 lb is 7 st 2 lb. Seven stone is 98 lb, leaving 2 lb.'],
          ['What is 130 pounds in stone?', '130 lb is 9 st 4 lb. Nine stone accounts for 126 lb, leaving 4 lb.'],
          ['What is 260 pounds in stone?', '260 lb is 18 st 8 lb, or about 18.57 stone.'],
          ['What is 280 lbs in stone?', '280 lb is exactly 20 stone. Dividing 280 by 14 leaves no extra pounds.'],
        ],
      },
      {
        heading: 'Decimal stone vs stone and pounds',
        paragraphs: [
          weightText(`${fmt(decimalExample / lbPerStone)} st is ${mixed(decimalExample)}. The 0.5 means half a stone. To find the extra pounds, multiply the decimal part by ${lbPerStone} (0.5 × ${lbPerStone} = ${halfStoneLb} lb).`),
        ],
      },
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
        ],
      },
      {
        heading: 'How to convert stone back to pounds',
        paragraphs: [
          'Multiply the number of stones by 14, then add any extra pounds.',
          'Pounds = (Stone × 14) + Extra pounds',
          'For example, 11 st 3 lb is (11 × 14) + 3 = 157 lb.',
        ],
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
        heading: 'How to read stone and pounds in the UK',
        paragraphs: [
          'If your bathroom scales show 11 st 4 lb, you’d say “eleven stone four”. That’s 11 × 14 + 4 = 158 lb. You may also see this shorthand in British horse racing, where 9-7 means 9 st 7 lb.',
        ],
      },
      {
        heading: 'Why does 100 lb show as 7.1429 st?',
        paragraphs: [
          '100 lb is exactly 7 st 2 lb. The last 2 lb are 2/14 of a stone, or 0.142857… st. The converter rounds the decimal result to four places. If you need to convert back to pounds, use 7 st 2 lb to avoid rounding.',
        ],
      },
    ],
    faq: [
      [
        'How many pounds are in a stone?',
        `One stone is exactly ${lbPerStone} pounds. Half a stone is ${halfStoneLb} lb.`,
      ],
      [
        'How do I convert pounds to stone and pounds?',
        `Divide the pounds by ${lbPerStone}. Count the whole stones and keep the remaining pounds. For example, 150 lb is ${mixed(150)}. For decimal stone, keep the fraction instead. At 100 lb that gives ${fmt(100 / lbPerStone, 4)} st.`,
      ],
      [
        'Is 7.2 stone the same as 7 stone 2 pounds?',
        `No. The decimal part is a fraction of 14 lb. For example, 7.2 st is ${mixed(pounds(7.2, 0))}. Half a stone is 7 lb, so 11.5 st means ${mixed(decimalLb)}, two pounds more than ${mixed(separateLb)}.`,
      ],
      [
        'Can I convert pounds and ounces to stone?',
        `Yes. Divide the ounces by 16 and add the result to the pounds. For example, 146 lb 8 oz is 146.5 lb, or ${mixed(146.5)}. If the remaining pounds round to 14, the converter adds a stone.`,
      ],
      [
        'How do I convert stone and pounds back to pounds?',
        'Multiply the whole stones by 14 and add the extra pounds. For 7 st 2 lb, that gives 7 × 14 + 2 = 100 lb. For a weight under one stone, use Swap and enter zero stones.',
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
        'If one litre of milk weighs 1.03 kg, then 5 litres weigh 5 × 1.03 = 5.15 kg.',
      ],
      [
        'Litres to kg by liquid',
        'Your chosen liquid comes first. Read across a row to compare the same volume of each liquid.',
        0,
      ],
    ],
    formula: 'Kilograms = Litres × Density (kg/L)',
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
        'How do I convert litres to kg?',
        'Multiply the litres by the liquid’s density in kg/L. For a liquid outside the list, choose Custom and enter a positive density. A density in g/ml has the same numerical value in kg/L.',
      ],
      [
        'Does 1 litre weigh 1 kg?',
        `A litre of water weighs about 1 kg, depending on its temperature. A litre of milk weighs about ${milk} kg, depending partly on its fat content. The weight depends on the liquid.`,
      ],
      [
        'How many litres is 1 kg of milk or oil?',
        `A kilogram of milk takes up about ${fmt(kg(1, milk, 'L', true), 3)} litres and a kilogram of olive oil about ${fmt(kg(1, oil, 'L', true), 3)} litres. These estimates use densities of ${milk} kg/L for milk and ${oil} kg/L for olive oil. Other oils vary.`,
      ],
      [
        'How much does a UK pint of olive oil weigh?',
        `A UK pint of olive oil weighs about ${fmt(kg(1, oil, 'UK pint'))} kg at ${oil} kg/L. A US liquid pint is smaller, so convert it to litres first.`,
      ],
      [
        'How do I convert kg back to litres?',
        `Divide kilograms by density in kg/L. For example, 2.06 kg of milk takes up about 2 L at ${milk} kg/L. Choose Milk and press Swap to try another weight.`,
      ],
    ],
    sources: [
      nist,
      fao,
      ['UK Government · Standard petrol and automotive diesel at 15 °C (Table 1)', 'https://assets.publishing.service.gov.uk/media/68aec69e9e1cebdd2c96a1cf/standard-temperature-accounting-guidance-2025.pdf#page=10'],
      ['Anton Paar · Blended flower honey at 20 °C', 'https://wiki.anton-paar.com/ca-en/flower-honey-blended/'],
      ['Neagu et al. · Deodorised sunflower oil at 20 °C (Table 2)', 'https://sciendo.com/2/v2/download/article/10.2478/auoc-2014-0013.pdf#page=2'],
    ],
  },
  jug: {
    sections: [
      [
        'How to convert grams to ml',
        'If your recipe calls for 250 g of milk, divide 250 by 1.03. That gives you about 243 ml, just below the 250 ml mark on your measuring jug.',
      ],
      [
        chartTitle(false),
        'Your chosen ingredient comes first. Read across each row to compare the same amount of different ingredients.',
        0,
      ],
    ],
    formula: 'Millilitres = Grams ÷ Density (g/ml)',
    furtherReading: [
      {
        heading: "Grams vs ml – What's the difference?",
        paragraphs: [
          'Grams tell you how heavy an ingredient is. Millilitres tell you how much space it takes up. Imagine your recipe calls for 200 g of flour, but you only have a measuring jug. If you fill it to the 200 ml mark, you’ll have about 104 g of flour — roughly half of what you need.',
          "A measuring jug works well for liquids like milk and oil. For flour, sugar and butter, kitchen scales are usually more reliable. If you're measuring flour with a jug, spoon it in loosely without pressing it down.",
        ],
      },
      {
        heading: 'Worked examples',
        topics: [
          [
            weightText('50 g of olive oil'),
            weightText(`Divide 50 by ${oil} to get about ${fmt(ml(50, oil))} ml. That’s a little above the 50 ml mark.`),
          ],
        ],
      },
      {
        heading: 'How to convert ml back to grams',
        paragraphs: [weightText(`Multiply the volume in ml by the density in g/ml. For milk, select Milk and tap Swap. For 150 ml, weigh out about ${fmt(ml(150, milk, true))} g.`)],
      },
      {
        heading: 'Common mistakes',
        topics: [
          ['Using the flour scale for sugar', 'A flour scale on a jug only works for flour. For sugar, choose the type in your recipe and use the ml markings.'],
          ['Reading the wrong scale', 'Check whether the recipe gives ml or fl oz. A jug can show both scales side by side.'],
        ],
      },
    ],
    faq: [
      [
        'How do I convert grams to ml?',
        'Divide the weight in grams by the ingredient’s density in g/ml. For an ingredient outside the list, choose Custom and enter a positive density. To find it from a packet, divide the net grams by the millilitres.',
      ],
      [
        'Is 1 gram the same as 1 ml?',
        `For water, 1 g takes up about 1 ml. A gram measures weight and a millilitre measures volume. Olive oil is less dense than water, so 1 g takes up about ${fmt(ml(1, oil))} ml.`,
      ],
      [
        'How many ml is 100 g of milk?',
        `For 100 g of milk, aim for about ${fmt(ml(100, milk))} ml at ${milk} g/ml. Stand the jug on a level surface and read the scale at eye height. Use scales if the markings are too far apart.`,
      ],
      [
        'How many ml is 100 g of flour?',
        `Loosely spooned, 100 g of wheat flour occupies about ${fmt(ml(100, flour))} ml at ${flour} g/ml. Tapping the jug settles the flour and pushes air out. For baking, weighing the flour is more reliable.`,
      ],
      [
        'Can I convert ml back to grams for any ingredient?',
        `Yes, if you know its density. Multiply the volume in ml by the density in g/ml. For instance, 100 ml of olive oil weighs about ${fmt(ml(100, oil, true))} g at ${oil} g/ml.`,
      ],
    ],
    sources: [
      fao,
      ['King Arthur Baking · Ingredient weight chart (old-fashioned or quick-cooking oats, 89 g per US cup)', 'https://www.kingarthurbaking.com/learn/ingredient-weight-chart'],
      ['King Arthur Baking · Measuring dry and liquid ingredients', 'https://www.kingarthurbaking.com/blog/2025/07/28/dry-vs-liquid-measuring-cups'],
      ['NIST · US measuring cup (PDF)', 'https://nvlpubs.nist.gov/nistpubs/hb/2012/NIST.HB.133-2013.pdf#page=167'],
      ['Australian Women’s Weekly · Golden syrup weight', 'https://www.womensweeklyfood.com.au/foodie-facts/cup-grams-ingredient-weight-conversion-1315/'],
      ['Australian Women’s Weekly · Cup sizes', 'https://www.womensweeklyfood.com.au/how-to/measurement-conversions-1313/'],
      ['Anton Paar · Blended flower honey at 20 °C', 'https://wiki.anton-paar.com/ca-en/flower-honey-blended/'],
      ['Neagu et al. · Deodorised sunflower oil at 20 °C (Table 2)', 'https://sciendo.com/2/v2/download/article/10.2478/auoc-2014-0013.pdf#page=2'],
    ],
  },
  ounce: {
    sections: [
      [
        'How to convert ounces to grams',
        'For fluid ounces, convert the volume to millilitres and multiply by the ingredient’s density in grams per millilitre.',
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
          ['Does your recipe say oz or fl oz?', 'If your recipe calls for 5 oz of butter, weigh out about 142 g. If it says fl oz, choose UK or US and select the ingredient. A fluid ounce measures volume.'],
          ['Mixing up UK and US measures', weightText(`A UK fluid ounce holds about ${fmt(fluid['UK fl oz'])} ml. A US fluid ounce holds about ${fmt(fluid['US fl oz'])} ml.`)],
        ],
      },
    ],
    faq: [
      [
        'How many grams are in an ounce?',
        `One regular ounce weighs exactly ${ounces.oz} g, or about ${fmt(ounces.oz)} g. Use this for food weights. For example, 5 oz of flour weighs about ${g(5)}. A fluid ounce measures volume.`,
      ],
      [
        'How do I convert ounces to grams?',
        `Multiply the weight in regular ounces by ${ounces.oz}. A 28 oz packet weighs about ${g(28)}. To check the label in reverse, divide the grams by the same number. For example, 100 g is about ${fmt(grams(100, 'oz', undefined, true))} regular ounces.`,
      ],
      [
        'What is 3.5 grams in ounces?',
        `3.5 g is about ${fmt(grams(3.5, 'oz', undefined, true), 4)} oz. This uses the regular ounce you see on food packets. To work it out by hand, divide 3.5 by ${ounces.oz}.`,
      ],
      [
        'How many grams are in a troy ounce?',
        `A troy ounce weighs ${ounces['troy oz']} g, compared with ${ounces.oz} g for a regular ounce. Gold dealers usually quote troy ounces.`,
      ],
      [
        'How many grams are in a fluid ounce?',
        `A UK fluid ounce of water weighs about ${fmt(fluid['UK fl oz'])} g and a US fluid ounce about ${fmt(fluid['US fl oz'])} g at 1 g/ml. Other liquids have different densities.`,
      ],
    ],
    sources: [nist, fao],
  },
  heat: {
    sections: [
      [
        'How to convert Fahrenheit to kelvin',
        '',
      ],
      [
        heatTitle(false),
        weightText(`The first row shows absolute zero. At standard atmospheric pressure, water freezes at ${zeroCInF} °F and boils at ${fmt(temperature(kelvinAtZeroC + 100, true).f)} °F.`),
        0,
      ],
    ],
    formula: heatFormula(false),
    furtherReading: [
      {
        heading: 'What is 1 degree Fahrenheit in kelvin?',
        paragraphs: [
          'A temperature of 1°F is approximately 255.93 K or −17.22°C.',
          'However, if the temperature increases by 1°F, it increases by about 0.56 K. This is because Fahrenheit and kelvin use different-sized units.',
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
        'How do I convert Fahrenheit to kelvin?',
        `Use K = (°F + ${-absoluteZero}) × ${fahrenheitRatio.numerator}/${fahrenheitRatio.denominator}. Add ${-absoluteZero} to the Fahrenheit reading first, then multiply the sum by five and divide by nine. For example, 32 °F gives ${temperature(32).k} K.`,
      ],
      [
        'What is absolute zero in Fahrenheit?',
        `The lower limit is ${minus(absoluteZero)} °F, which is absolute zero, or 0 K. For a reading below freezing, use the +/− button if your phone keyboard lacks a minus key.`,
      ],
      [
        'What is −40 °F in kelvin?',
        `−40 °F is ${k(-40)}. This is also −40 °C, where the Fahrenheit and Celsius readings match. The symbol for kelvin is K, without a degree sign.`,
      ],
      [
        'How much is a change of 1 °F in kelvin?',
        'A change of 1 °F is a change of 5/9 K. A rise of 9 °F therefore equals a rise of 5 K. For temperature differences, leave out the offset for absolute zero.',
      ],
      [
        'How do I convert kelvin back to Fahrenheit?',
        `Press Swap and enter the kelvin value, or use °F = K × 9/5 − 459.67. As a quick check, ${kelvinAtZeroC} K equals ${zeroCInF} °F.`,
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
