import {
  kg,
  ml,
  grams,
  temperature,
  fmt,
  mixed,
  pounds,
  lbPerStone,
  volumes,
  fluid,
  ounces,
  densities as d,
  absoluteZero,
} from './convert';
const milk = d.Milk,
  oil = d['Olive oil'],
  flour = d['Wheat flour'];
const g = (n: number) => fmt(grams(n)) + ' g';
const k = (n: number) => fmt(temperature(n).k) + ' K';
const nist = [
  'NIST · Conversion factors by unit',
  'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8',
];
const fao = [
  'FAO/INFOODS · Density database (PDF)',
  'https://www.fao.org/4/ap815e/ap815e.pdf',
];
type Guide = {
  sections: [string, string, number?][];
  examples: string[];
  faq: [string, string][];
  sources: string[][];
};
export const guides: Record<import('../config').Id, Guide> = {
  stone: {
    sections: [
      [
        'What is 100 lbs in stone?',
        '100 lb is ' +
          mixed(100) +
          '. The whole stones account for ' +
          pounds(7, 0) +
          ' lb. The remaining pounds go after the stone figure.',
      ],
      [
        'Pounds in stone chart',
        'Read across for the mixed and decimal versions of each weight.',
        0,
      ],
      [
        'How to convert lbs to stones',
        '1 st = ' +
          lbPerStone +
          ' lb. For the conversion lbs to stones, divide the total pounds by 14. Keep the whole number as stone, then subtract that many lots of 14 lb to find the remainder.',
      ],
      [
        'Decimal stone vs stone and pounds',
        'The digits after the decimal point are a fraction of a stone. Multiply that fraction by 14 to read it in pounds.',
      ],
    ],
    examples: [
      '100 ÷ 14 gives 7 whole stones. Subtract 7 × 14 from 100 to leave 2 lb.',
      '140 ÷ 14 gives ' + mixed(140) + '. There are no pounds left over.',
    ],
    faq: [
      [
        'What is 100lbs in stone?',
        mixed(100) + ', or about ' + fmt(100 / lbPerStone, 4) + ' st.',
      ],
      [
        'How do I express pounds as whole stones?',
        'Count complete groups of 14 lb and write any pounds left over separately.',
      ],
      [
        'How do I calculate decimal stone?',
        'Divide the total pounds by 14 and keep the fractional part.',
      ],
      [
        'Is 7.2 st the same as 7 st 2 lb?',
        'No. 7.2 st is ' + mixed(pounds(7.2, 0)) + '.',
      ],
      ['What is 150 lb in stone?', '150 lb is ' + mixed(150) + '.'],
      [
        'How do I change stone back to pounds?',
        'Multiply the stone by 14 and add the extra pounds. For 7 st 2 lb that gives ' +
          pounds(7, 2) +
          ' lb.',
      ],
    ],
    sources: [nist],
  },
  liquid: {
    sections: [
      [
        'How much does 1 litre weigh?',
        'A litre of water weighs about ' +
          kg(1, d.Water) +
          ' kg. The same volume of milk weighs about ' +
          kg(1, milk) +
          ' kg and olive oil about ' +
          kg(1, oil) +
          ' kg.',
      ],
      [
        'Litres to kg by liquid',
        'The selected liquid appears first. All masses use approximate densities.',
        0,
      ],
      [
        'How density changes weight',
        'kg = L × density. Use density in kg/L. A denser liquid puts more mass in the same jug.',
      ],
      [
        'UK pints and gallons',
        'A UK pint holds ' +
          volumes['UK pint'] +
          ' L and a UK gallon holds ' +
          volumes['UK gallon'] +
          ' L. A four-pint UK milk bottle holds about ' +
          fmt(kg(4, milk, 'UK pint')) +
          ' kg of milk, excluding the bottle.',
      ],
    ],
    examples: [
      'A jug holding 2 L of water contains about 2 × ' +
        d.Water +
        ' = ' +
        kg(2, d.Water) +
        ' kg of water.',
      'For 5 L of olive oil, multiply 5 by ' +
        oil +
        ' to get about ' +
        kg(5, oil) +
        ' kg.',
    ],
    faq: [
      [
        'What does “1 liter in kilogram” mean?',
        'To convert one liter to kilograms, use the density in kg/L. If the columns of a US chart read “liters kilograms”, check which liquid the chart assumes.',
      ],
      [
        'How do I convert litres to kilograms?',
        'Multiply litres by density. If a jug shows “L kg” side by side, the scales match only for a density of 1 kg/L.',
      ],
      [
        'Are litres and kilograms equal for water?',
        'Approximately. A litre measures volume and a kilogram measures mass. Water density varies with temperature.',
      ],
      [
        'What does 1 litre of milk weigh?',
        'About ' +
          kg(1, milk) +
          ' kg. The fat content affects the exact weight.',
      ],
      [
        'How heavy is a UK pint of olive oil?',
        'About ' + fmt(kg(1, oil, 'UK pint')) + ' kg.',
      ],
      [
        'How do I convert kg back to litres?',
        'Choose Swap and divide mass by density. For milk, 2.06 kg gives ' +
          kg(2.06, milk, 'L', true) +
          ' L.',
      ],
    ],
    sources: [nist, fao],
  },
  jug: {
    sections: [
      [
        'Grams vs ml explained',
        'Grams measure mass on a scale. Millilitres measure the space an ingredient takes up in a jug. A gram vs ml comparison depends on density.',
      ],
      [
        '100 g in ml by ingredient',
        'Find the 100 g row and follow it across to compare jug readings. The selected ingredient comes first. Volumes are approximate.',
        0,
      ],
      [
        'How to convert g into ml',
        'Divide the weight in grams by the density in g/ml. A smaller density means a larger volume for the same weight.',
      ],
      [
        'Measuring flour in a jug',
        'Use the ml scale on a UK measuring jug. Spoon in flour gently and level the surface. Tapping the jug squeezes out air, so the same flour sits lower on the scale.',
      ],
    ],
    examples: [
      'For 100 g of milk, 100 ÷ ' +
        milk +
        ' gives about ' +
        fmt(ml(100, milk)) +
        ' ml.',
      'For 91.8 g of olive oil, 91.8 ÷ ' +
        oil +
        ' gives ' +
        fmt(ml(91.8, oil)) +
        ' ml.',
    ],
    faq: [
      [
        'How do I convert a recipe weight to volume?',
        'Select the ingredient and enter the grams. For a custom ingredient, use its density in g/ml.',
      ],
      [
        'Why does flour fill more of a jug than milk?',
        'Loose flour contains pockets of air, so the same mass takes up more space.',
      ],
      [
        'Is 1 g the same as 1 ml?',
        'Only approximately for water. A gram of oil takes up about ' +
          fmt(ml(1, oil)) +
          ' ml.',
      ],
      [
        'How many ml is 100 g of milk?',
        'About ' +
          fmt(ml(100, milk)) +
          ' ml. Set the jug on a flat surface and read at eye level.',
      ],
      [
        'How many ml is 100 g of wheat flour?',
        'About ' +
          fmt(ml(100, flour)) +
          ' ml when loosely filled. Weigh it for a more reliable result.',
      ],
      [
        'How do I change ml back to grams?',
        'Multiply ml by density. For example, 100 ml of olive oil weighs about ' +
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
        'A regular avoirdupois ounce is ' +
          ounces.oz +
          ' g. Use this setting for dry weights in UK recipes.',
      ],
      [
        '5 oz and 28 oz in grams',
        'With regular ounces, 5 oz is about ' +
          g(5) +
          ' and 28 oz is about ' +
          g(28) +
          '.',
      ],
      [
        'Ounces to grams chart',
        'Choose an ounce type above to update both charts.',
        0,
      ],
      [
        'Grams to ounces chart',
        'Use the weight on a packet to find its equivalent in the selected measure.',
        1,
      ],
      [
        'Regular, troy and fluid ounces',
        'Regular and troy ounces measure mass. A UK fluid ounce holds ' +
          fluid['UK fl oz'] +
          ' ml and a US fluid ounce holds ' +
          fluid['US fl oz'] +
          ' ml. Multiply the volume by the ingredient’s density in g/ml.',
      ],
    ],
    examples: [
      'For half a regular ounce, multiply ½ by ' +
        ounces.oz +
        ' to get about ' +
        g(0.5) +
        '.',
      'For 2½ regular ounces, 2.5 × ' +
        ounces.oz +
        ' gives about ' +
        g(2.5) +
        '.',
    ],
    faq: [
      [
        'How many oz are in 100 g?',
        'About ' + fmt(grams(100, 'oz', 1, true)) + ' regular oz.',
      ],
      [
        'How does the ounce to g converter work?',
        'It multiplies regular ounces by ' +
          ounces.oz +
          ' and divides by the same factor after Swap.',
      ],
      [
        'How do I convert 28oz to g?',
        'Select regular oz and choose 28 for ' + g(28) + '.',
      ],
      [
        'Does “5 ounce to grams” use regular ounces for recipes?',
        'Yes. A 5 oz portion weighs about ' + g(5) + ' using regular ounces.',
      ],
      [
        'How does a troy ounce differ?',
        'A troy ounce weighs ' +
          ounces['troy oz'] +
          ' g. It is heavier than a regular ounce.',
      ],
      [
        'How many grams are in a UK fluid ounce?',
        'It depends on the ingredient. One UK fluid ounce of water weighs about ' +
          fmt(grams(1, 'UK fl oz', 1)) +
          ' g.',
      ],
    ],
    sources: [nist, fao],
  },
  heat: {
    sections: [
      [
        'What is 0 °F in kelvin?',
        'Converting 0 F to kelvin gives about ' +
          k(0) +
          '. That is ' +
          fmt(temperature(0).c) +
          ' °C.',
      ],
      [
        'Fahrenheit to Kelvin chart',
        'Compare freezing and boiling points of water at standard atmospheric pressure with absolute zero.',
        0,
      ],
      [
        'Conversion formula',
        'To express Fahrenheit in kelvin, use K = (°F + 459.67) × 5/9. Add first, then multiply by five and divide by nine.',
      ],
      [
        'Absolute zero and negative values',
        'Absolute zero is ' +
          absoluteZero +
          ' °F or 0 K. Negative Fahrenheit values are valid down to that limit.',
      ],
    ],
    examples: [
      'Water freezes at 32 °F. (32 + 459.67) × 5/9 gives ' + k(32) + '.',
      'Water boils at 212 °F. (212 + 459.67) × 5/9 gives ' + k(212) + '.',
    ],
    faq: [
      [
        'How warm is 0 °F on the kelvin scale?',
        'About ' + k(0) + ', below the freezing point of water.',
      ],
      [
        'Which scale comes first in “conversion Fahrenheit Kelvin”?',
        'Start with Fahrenheit and read the result in kelvin. Choose Swap to start with kelvin instead.',
      ],
      [
        'Why add 459.67 before scaling?',
        'It shifts the starting point to absolute zero. Multiplying by 5/9 then changes the size of each step.',
      ],
      [
        'What is −40 °F?',
        k(-40) +
          '. The Celsius reading is also ' +
          fmt(temperature(-40).c) +
          ' °C.',
      ],
      [
        'Why does K have no degree sign?',
        'The SI unit is called the kelvin and its symbol is K.',
      ],
      [
        'How do I convert kelvin back to °F?',
        'Use °F = K × 9/5 − 459.67. For example, 273.15 K gives ' +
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
