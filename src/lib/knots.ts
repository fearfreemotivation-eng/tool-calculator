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
        'How many mph is one knot?',
        `One knot is about ${mph(1)} mph, so it’s roughly 15% faster than 1 mph. A knot covers one nautical mile in an hour. The mile used for road speeds is shorter.`,
      ],
      [
        'How do I convert knots to mph?',
        `Multiply the knots by ${nautical} and divide by ${mile}. These are the lengths of a nautical mile and an international mile in kilometres. For example, 50 kts gives about ${mph(50, 2)} mph.`,
      ],
      [
        'What do kn and kts mean?',
        'Both stand for knots. The hour is already part of the unit. Knots per hour would describe how quickly the speed changes, rather than the speed itself.',
      ],
      [
        'How do I convert mph back to knots?',
        `Press Swap and enter a speed of zero or more in mph. To check by hand, multiply the mph reading by ${mile} and divide by ${nautical}.`,
      ],
      [
        'Why do I get a different answer when I multiply knots by 1.15?',
        'Rounding the factor before multiplying introduces a small error that grows with the speed. The calculator uses the full mile lengths and rounds the displayed answer to your chosen precision.',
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
