import { exact, picks, type Exact } from './exact';
import { places, weightsAct, type ToolForm } from './toolForm';
export const mile = '1.609344';
export const mileSource = [
  'NIST · International mile',
  'https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors',
];
const uk = '4.54609',
  us = '3.785411784';
export function efficiency(mpg: Exact, gallon = uk) {
  return mpg.times(mile).over(gallon);
}
export function mileage(kml: Exact, gallon = uk) {
  return kml.times(gallon).over(mile);
}
const fixed = (value: Exact, d = 4) => {
  const [n, f = ''] = value.show(d, false).split('.');
  return n + '.' + f.padEnd(d, '0');
};
const digits = places(6, 4);
delete digits.options!['0'];
delete digits.options!['1'];
const forty = efficiency(exact(40));
export const mpg: ToolForm = {
  rows: [
    [
      {
        id: 'gallon',
        label: 'Gallon',
        value: 'UK',
        options: { UK: 'UK imperial', US: 'US liquid' },
      },
      digits,
    ],
    [{ id: 'amount', label: 'Miles per gallon (mpg)', value: '40' }],
  ],
  helper: 'Choose the gallon used in your mileage figure.',
  presets: picks([30, 40, 50]),
  calculate({ amount, places, gallon, direction }) {
    const input = exact(amount),
      reverse = direction === 'reverse';
    const other = gallon === 'UK' ? 'US' : 'UK';
    const convert = reverse ? mileage : efficiency;
    const main = convert(input, gallon === 'UK' ? uk : us),
      alternate = convert(input, gallon === 'UK' ? us : uk);
    const kml = reverse ? input : main;
    const consumption = kml.n
      ? fixed(exact(100).over(kml), +places)
      : 'undefined';
    const result =
      fixed(main, +places) + (reverse ? ' ' + gallon + ' mpg' : ' km/L');
    return {
      main: result,
      detail:
        other +
        ' · ' +
        fixed(alternate, +places) +
        (reverse ? ' mpg' : ' km/L') +
        '\n' +
        gallon +
        ' · ' +
        consumption +
        ' L/100 km',
      key: reverse ? undefined : input.full(),
      swap: {
        direction: reverse ? 'forward' : 'reverse',
        amount: main.show(18, false),
      },
    };
  },
  table: {
    headers: ['mpg', 'UK km/L', 'US km/L'],
    rows: [1, 20, 30, 35, 40, 50, 60].map((n) => [
      String(n),
      fixed(efficiency(exact(n))),
      fixed(efficiency(exact(n), us)),
    ]),
  },
  guide: {
    formula: 'km/L = mpg × ' + mile + ' ÷ litres per gallon',
    sections: [
      [
        'From miles per gallon to kilometres per litre',
        'One mile is ' +
          mile +
          ' km. Divide by ' +
          uk +
          ' for a UK gallon or ' +
          us +
          ' for a US liquid gallon. Divide 100 by the km/L result for litres per 100 km.',
      ],
      [
        'UK and US mileage compared',
        'Each row starts with the same mpg reading. The columns use different gallon sizes.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            '40 UK mpg',
            'A UK mileage figure of 40 mpg gives about ' +
              fixed(forty) +
              ' km/L, or ' +
              fixed(exact(100).over(forty)) +
              ' L/100 km.',
          ],
          [
            '40 US mpg',
            'A US specification of 40 mpg gives about ' +
              fixed(efficiency(exact(40), us)) +
              ' km/L.',
          ],
          [
            'A reading of 15 km/L',
            'On the UK scale that works out to about ' +
              fixed(mileage(exact(15))) +
              ' mpg.',
          ],
        ],
      },
      {
        heading: 'From km/L back to mpg',
        paragraphs: [
          'Multiply kilometres per litre by the litres in your gallon, then divide by ' +
            mile +
            '.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Comparing different gallons',
            'Check the units on an imported car’s display before comparing it with a UK brochure.',
          ],
          [
            'Reading consumption backwards',
            'Higher km/L means you travel further on a litre. Lower L/100 km means you use less fuel over the same distance.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How do I convert mpg to km per litre?',
        `Multiply mpg by ${mile} to convert miles to kilometres. Divide by ${uk} for UK gallons or ${us} for US gallons. Round the result after both steps.`,
      ],
      [
        'What is 40 UK mpg in km per litre?',
        `40 UK mpg is about ${fixed(forty)} km/L. That means the car travels just over 14 kilometres on a litre of fuel at that rate.`,
      ],
      [
        'Why are UK and US mpg different?',
        `A US gallon holds ${us} litres, less than a UK gallon. The same car travels fewer miles per US gallon. Choose US mpg if your figure comes from an American fuel economy rating.`,
      ],
      [
        'How do I convert km per litre back to mpg?',
        'Read kmpl or kpl as kilometres per litre (km/L). Choose the gallon used in the mpg figure, then press Swap and enter the km/L value. Compare the two readings using the same gallon.',
      ],
      [
        'How do I convert km/L to litres per 100 km?',
        'Divide 100 by the kilometres per litre. A car that travels further per litre uses less fuel over the same distance. At zero km/L, the calculation would divide by zero, so there’s no result.',
      ],
    ],
    sources: [
      weightsAct,
      mileSource,
      [
        'NIST Handbook 133 · US gallons and inches',
        'https://nvlpubs.nist.gov/nistpubs/hb/2012/NIST.HB.133-2013.pdf#page=167',
      ],
    ],
  },
};
