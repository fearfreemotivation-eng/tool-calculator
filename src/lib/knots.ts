import { exact, type Exact } from './exact';
import { places, type ToolForm, type Values } from './toolForm';

export const nautical = '1.852';
export const mile = '1.609344';

export const knotsForwardPresets: [string, string][] = [
  ['5', '5'],
  ['10', '10'],
  ['20', '20'],
  ['30', '30'],
  ['50', '50'],
  ['100', '100'],
];

export const knotsReversePresets: [string, string][] = [
  ['10', '10'],
  ['20', '20'],
  ['30', '30'],
  ['50', '50'],
  ['60', '60'],
  ['70', '70'],
];

export const knotsForwardRows = [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 100];
export const knotsReverseRows = [5, 10, 15, 20, 25, 30, 40, 50, 55, 60, 65, 70, 80, 100, 120];

export function knotsToMphExact(kn: Exact | string | number) {
  return exact(kn).times(nautical).over(mile);
}

export function mphToKnotsExact(mph: Exact | string | number) {
  return exact(mph).times(mile).over(nautical);
}

export function knotsChart(reverse: boolean) {
  if (reverse) {
    return {
      title: 'MPH to knots conversion chart',
      linkLabel: 'MPH to knots conversion chart ↓',
      headers: ['MPH', 'Knots', 'km/h'],
      rows: knotsReverseRows.map((m) => [
        exact(m).full(),
        mphToKnotsExact(m).show(2),
        exact(m).times(mile).show(2),
      ]),
    };
  }
  return {
    title: 'Knots to mph conversion chart',
    linkLabel: 'Knots to mph conversion chart ↓',
    headers: ['Knots', 'MPH', 'km/h'],
    rows: knotsForwardRows.map((k) => [
      exact(k).full(),
      knotsToMphExact(k).show(2),
      exact(k).times(nautical).show(2),
    ]),
  };
}

export function knotsCalculation(v: Values) {
  const inputVal = exact(v.amount);
  const reverse = v.direction === 'reverse';
  const placesNum = Number(v.places ?? 2);
  if (reverse) {
    const out = mphToKnotsExact(inputVal);
    return {
      heading: `How to convert ${inputVal.full()} mph to knots`,
      note: 'One mile per hour is approximately 0.868976 knots (using exact mile lengths: 1.609344 ÷ 1.852).',
      instruction: 'Multiply your speed in mph by this conversion factor.',
      equation: `${inputVal.full()} × 0.868976 ≈ ${out.show(placesNum)}`,
      result: `${inputVal.full()} mph ≈ ${out.show(placesNum)} knots`,
    };
  }
  const out = knotsToMphExact(inputVal);
  return {
    heading: `How to convert ${inputVal.full()} knots to mph`,
    note: 'One knot is approximately 1.150779 miles per hour (using exact mile lengths: 1.852 ÷ 1.609344).',
    instruction: 'Multiply your speed in knots by this conversion factor.',
    equation: `${inputVal.full()} × 1.150779 ≈ ${out.show(placesNum)}`,
    result: `${inputVal.full()} knots ≈ ${out.show(placesNum)} mph`,
  };
}

export function travelDistance(v: Values, minutesTotal: number) {
  if (!Number.isFinite(minutesTotal) || minutesTotal < 0)
    throw Error('Enter a valid duration of zero or more.');
  const inputVal = exact(v.amount);
  const reverse = v.direction === 'reverse';
  const kmh = inputVal.times(reverse ? mile : nautical);
  const hours = exact(String(minutesTotal)).over(60);
  const km = kmh.times(hours);
  const miles = km.over(mile);
  const nm = km.over(nautical);
  return {
    milesText: miles.show(2) + ' miles',
    nmText: nm.show(2) + ' nautical miles',
    kmText: km.show(2) + ' kilometres',
    miles,
    nm,
    km,
  };
}

const wind = 50;

export function knotsReading(v: Values, sourceAmount?: string) {
  const reverse = v.direction === 'reverse';
  const p = Number(v.places ?? 2);
  const inputVal =
    sourceAmount !== undefined
      ? reverse
        ? knotsToMphExact(sourceAmount)
        : mphToKnotsExact(sourceAmount)
      : exact(v.amount);
  const kmh = inputVal.times(reverse ? mile : nautical);
  const value = kmh.over(reverse ? nautical : mile);
  return {
    main: value.show(p) + (reverse ? ' kn' : ' mph'),
    copy: value.show(Math.max(p, 6), false) + (reverse ? ' kn' : ' mph'),
    detail: `${kmh.show(p)} km/h · ${kmh.over('3.6').show(p)} m/s`,
    key: inputVal.full(),
    generated: inputVal.show(p, false),
    swap: {
      amount: value.show(p, false),
      direction: reverse ? 'forward' : 'reverse',
    },
  };
}

export const knots: ToolForm = {
  rows: [
    [places(6, 2)],
    [{ id: 'amount', label: 'Knots (kn)', value: String(wind) }],
  ],
  presets: Object.fromEntries(knotsForwardPresets),
  helper: '',
  calculate(v) {
    return knotsReading(v);
  },
  table: {
    headers: ['Knots', 'MPH', 'km/h'],
    rows: knotsChart(false).rows,
  },
  guide: {
    formula: 'mph ≈ Knots × 1.15078',
    sections: [
      ['How to convert knots to mph', ''],
      [
        'Knots to mph conversion chart',
        'Calculated from exact mile lengths (1 nautical mile = 1,852 m, 1 international mile = 1,609.344 m).',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How many mph is one knot?',
        'One knot is about 1.15 mph, roughly 15% faster than 1 mph. A knot equals one nautical mile per hour, and a nautical mile is longer than a road mile.',
      ],
      [
        'How do I convert knots to mph?',
        'Multiply the knots by 1.852 and divide by 1.609344 (or approximately × 1.15078). For example, 50 kts is about 57.54 mph.',
      ],
      [
        'What do kn and kts mean?',
        'Both are abbreviations for knots. The “per hour” is already built into the unit — saying “knots per hour” describes acceleration, not speed.',
      ],
      [
        'How do I convert mph back to knots?',
        'Press Swap and enter a speed of zero or more in mph. To check by hand, multiply mph by 1.609344 and divide by 1.852.',
      ],
      [
        'Why do I get a different answer when I multiply knots by 1.15?',
        'Rounding the conversion factor before multiplying creates a small error that grows at higher speeds. This calculator uses exact mile definitions and rounds only the displayed result.',
      ],
    ],
    sources: [
      [
        'NOAA · Nautical miles and knots',
        'https://oceanservice.noaa.gov/facts/nautical-mile-knot.html',
      ],
      [
        'NIST · International mile',
        'https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors',
      ],
    ],
  },
};
