import { parse, fmt } from './convert';
import type { ToolForm, Values } from './toolForm';
export function pitch(run: number, drop: number) {
  if (run <= 0 || !Number.isFinite(run))
    throw Error('Enter a horizontal run above zero.');
  const ratio = drop / run;
  if (!Number.isFinite(ratio)) throw Error('Try a smaller value.');
  return {
    drop,
    grade: ratio * 100,
    angle: (Math.atan(ratio) * 180) / Math.PI,
    n: drop ? 1 / ratio : 0,
  };
}
export function slope(v: Values) {
  const imperial = v.units === 'imperial',
    scale = imperial ? 25.4 : 1;
  const run = parse(v.run) * (imperial ? 304.8 : 1000);
  const value = parse(v.amount);
  const reverse = v.direction === 'reverse';
  if (!reverse && v.mode === 'ratio' && value <= 0)
    throw Error('Enter a ratio denominator above zero.');
  const drop = reverse
    ? value * scale
    : v.mode === 'ratio'
      ? run / value
      : (run * value) / (v.mode === 'percent' ? 100 : 1000);
  const p = pitch(run, drop);
  const high = v.high.trim() ? parse(v.high) : null;
  return {
    ...p,
    run,
    scale,
    high,
    low: high === null ? null : high - Math.abs(drop) / scale,
  };
}
const mm = (m: number, n: number) =>
  slope({ run: String(m), amount: String(n), mode: 'ratio', high: '' });
const first = mm(3, 60),
  last = mm(4.8, 80),
  survey = pitch(3000, 60);
export const patio: ToolForm = {
  rows: [
    [
      {
        id: 'units',
        label: 'Units',
        value: 'metric',
        options: { metric: 'm and mm', imperial: 'ft and in' },
      },
      {
        id: 'mode',
        label: 'Slope format',
        value: 'ratio',
        options: {
          ratio: '1 in N',
          percent: 'Percentage',
          rate: 'mm per metre',
        },
        when: { direction: 'forward' },
      },
    ],
    [
      { id: 'run', label: 'Run (m)', value: '3' },
      { id: 'high', label: 'High (mm, optional)', value: '' },
    ],
    [{ id: 'amount', label: 'Slope (1 in N)', value: '60' }],
  ],
  helper: 'Use the horizontal run and your project specification.',
  calculate(v) {
    const p = slope(v),
      rev = v.direction === 'reverse';
    const unit = v.units === 'imperial' ? ' in' : ' mm';
    const drop = fmt(p.drop / p.scale, 4) + unit;
    const grade = p.drop ? fmt(p.grade, 3) + '%' : 'Flat';
    const info = p.drop
      ? '1 in ' +
        fmt(Math.abs(p.n), 3) +
        ' · ' +
        fmt(p.angle, 3) +
        '° · ' +
        fmt(p.grade * 10, 3) +
        ' mm/m'
      : '0% · 0°';
    const low = p.low === null ? '' : '\nLow edge ' + fmt(p.low, 4) + unit;
    const back = p.drop > 0 ? p.n : p.grade;
    return {
      main: rev ? grade : drop + (p.drop ? '' : ' · flat'),
      detail:
        (rev ? drop : grade) +
        ' · ' +
        info +
        low +
        (p.drop < 0 ? '\nFall runs right to left.' : ''),
      key:
        !rev &&
        v.units === 'metric' &&
        v.mode === 'ratio' &&
        [40, 60, 80].includes(parse(v.amount))
          ? String(parse(v.run))
          : undefined,
      swap: {
        amount: (rev ? back : p.drop / p.scale).toLocaleString('en-GB', {
          useGrouping: false,
          maximumSignificantDigits: 16,
        }),
        direction: rev ? 'forward' : 'reverse',
        mode: rev ? (p.drop > 0 ? 'ratio' : 'percent') : v.mode,
      },
    };
  },
  table: {
    headers: ['Run (m)', '1:40 (mm)', '1:60 (mm)', '1:80 (mm)'],
    rows: [1.2, 2.4, 3, 3.6, 4.8, 6].map((m) => [
      String(m),
      ...[40, 60, 80].map((n) => fmt(mm(m, n).drop, 2)),
    ]),
  },
  guide: {
    formula: 'Drop (mm) = 1,000 × run (m) ÷ N',
    sections: [
      [
        'Finding the low edge',
        'For 1 in N, enter N as the slope. Subtract the size of the drop from the high edge level. Divide the signed drop in mm by ten times the run in metres for the percentage. The angle is the inverse tangent of drop divided by run in the same units.',
      ],
      [
        'Fall over a horizontal run',
        'These ratios are examples. Follow the specification for your surface and drainage layout.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A 3 m patio',
            'At 1 in 60, the drop is ' +
              first.drop +
              ' mm, about ' +
              fmt(first.grade, 3) +
              '%.',
          ],
          [
            'Setting out two levels',
            'Over 4.8 m at 1 in 80, the fall is ' +
              last.drop +
              ' mm. From a high level of 1,200 mm, the low edge is ' +
              (1200 - last.drop).toLocaleString('en-GB') +
              ' mm.',
          ],
          [
            'Checking an existing slab',
            'Measure the difference from a level line at both ends. A 60 mm drop over 3 m gives ' +
              survey.grade +
              '% or 1:' +
              survey.n +
              '.',
          ],
        ],
      },
      {
        heading: 'From a measured drop to a gradient',
        paragraphs: [
          'Choose Swap and enter the drop. A negative drop reverses the arrow. Zero means the edges are level.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Measuring along the surface',
            'Take the horizontal distance between the edges.',
          ],
          [
            'Mixing levels',
            'Measure both ends from the same reference height.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How do I calculate the slope of a patio?',
        'To find the slope as a percentage, divide the drop by the horizontal distance in the same units and multiply by 100. To find the drop from a ratio, divide the run by the second number. For a 1 in 60 fall over 3 metres, divide 3,000 by 60. The far edge is 50 mm lower.',
      ],
      [
        'How much fall does a patio need?',
        'Use the fall specified for your paving and site. Surface texture and joints affect drainage. Enter the recommended ratio or percentage to see how much lower the far edge should be.',
      ],
      [
        'How do I measure the slope of an existing patio?',
        'Measure the horizontal distance between the edges and the vertical drop between them. Press Swap and enter those measurements. A tape laid along the paving gives a slightly longer distance than the horizontal run.',
      ],
      [
        'How do I work out the height of the lower edge?',
        'Subtract the drop from the height of the upper edge. You can enter the high level with the run and gradient to do this automatically. Measure both heights from the same fixed point.',
      ],
      [
        'What does a negative slope mean?',
        'A negative drop means the surface rises in the direction you measured. Use Percentage for a signed grade, or Swap to enter a measured drop. A zero drop means the two edges are level.',
      ],
    ],
    sources: [
      [
        'NIST · Foot to metre conversion',
        'https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors',
      ],
      [
        'NIST Handbook 133 · Units of length',
        'https://nvlpubs.nist.gov/nistpubs/hb/2012/NIST.HB.133-2013.pdf#page=167',
      ],
    ],
  },
};
