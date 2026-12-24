import { mile, mileSource } from './mpg';
import { exact, picks } from './exact';
import { places, type ToolForm } from './toolForm';
const nautical = '1.852';
const mph = (kn: number, d = 3) => exact(kn).times(nautical).over(mile).show(d);
const wind = 50;
export const knots: ToolForm = {
  rows: [
    [places(6, 3)],
    [{ id: 'amount', label: 'Knots (kn)', value: String(wind) }],
  ],
  presets: picks([10, 20, 30, 50]),
  helper: 'Enter a speed of zero or more.',
  calculate({ amount, places, direction }) {
    const input = exact(amount),
      reverse = direction === 'reverse';
    const kmh = input.times(reverse ? mile : nautical);
    const value = kmh.over(reverse ? nautical : mile);
    return {
      main: value.show(+places) + (reverse ? ' kn' : ' mph'),
      detail:
        kmh.show(+places) + ' km/h\n' + kmh.over('3.6').show(+places) + ' m/s',
      key: reverse ? undefined : input.full(),
      swap: {
        amount: value.show(18, false),
        direction: reverse ? 'forward' : 'reverse',
      },
    };
  },
  table: {
    headers: ['Knots (kn)', 'Miles per hour (mph)'],
    rows: [1, 5, 10, 15, 20, 30, 40, 50, 60, 100].map((n) => [
      String(n),
      mph(n),
    ]),
  },
  guide: {
    formula: 'mph = kn × ' + nautical + ' ÷ ' + mile,
    sections: [
      [
        'Nautical miles and road miles',
        '50 kts ≈ ' +
          mph(wind, 2) +
          ' mph. A knot is one nautical mile per hour. A nautical mile covers ' +
          nautical +
          ' km and a road mile covers ' +
          mile +
          ' km.',
      ],
      [
        'Wind speeds in knots and mph',
        'The right column gives miles per hour rounded to three decimal places.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A 50-knot reading',
            '50 kn = ' +
              exact(wind).times(nautical).full() +
              ' km/h, or about ' +
              mph(wind) +
              ' mph.',
          ],
          [
            'A wind forecast',
            'A wind of 20 kn is blowing at about ' + mph(20) + ' mph.',
          ],
          [
            'A speed in mph',
            '60 mph is about ' +
              exact(60).times(mile).over(nautical).show(3) +
              ' kn.',
          ],
        ],
      },
      {
        heading: 'From mph to knots',
        paragraphs: [
          'Multiply mph by ' +
            mile +
            ' to get km/h, then divide by ' +
            nautical +
            '.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Adding an extra hour',
            'The word knot already includes the time. Knots per hour describes how quickly a speed changes.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How do I convert knots to miles per hour?',
        'Each knot is about ' +
          mph(1) +
          ' mph. The calculator uses the full mile lengths before rounding.',
      ],
      [
        'What is 50 kts in mph?',
        'About ' + mph(wind, 2) + ' mph to two decimal places.',
      ],
      [
        'Is kts the same as knots?',
        'Yes. Forecasts often use kts for knots. The symbol kn means the same thing.',
      ],
      [
        'Why is "knots per hour" misleading?',
        'A knot already measures distance per hour. A second “per hour” changes the meaning.',
      ],
      [
        'What is the formula?',
        'Multiply knots by the length of a nautical mile and divide by the length of a road mile, using kilometres for both.',
      ],
      [
        'How do I convert mph back to knots?',
        'Select Swap and enter the speed in mph to see knots first.',
      ],
    ],
    sources: [
      [
        'NOAA · Nautical miles and knots',
        'https://oceanservice.noaa.gov/facts/nautical-mile-knot.html',
      ],
      mileSource,
    ],
  },
};
