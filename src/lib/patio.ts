import { parse, fmt } from './convert';
import type { ToolForm, Values } from './toolForm';

export const patioRatios = [40, 50, 60, 80, 100];
export const patioMetricRuns = [1, 1.2, 2, 2.4, 3, 3.6, 4, 4.8, 5, 6, 7, 8, 9, 10];
export const patioImperialRuns = [3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 30, 32];
export const patioReverseDropsMm = [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 100, 120, 150];
export const patioReverseDropsIn = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

export function pitch(runMm: number, dropMm: number) {
  if (runMm <= 0 || !Number.isFinite(runMm))
    throw Error('Enter a horizontal length above zero.');
  const ratio = dropMm / runMm;
  if (!Number.isFinite(ratio)) throw Error('Try a smaller value.');
  return {
    drop: dropMm,
    grade: ratio * 100,
    angle: (Math.atan(ratio) * 180) / Math.PI,
    n: dropMm ? 1 / ratio : 0,
  };
}

export function slope(v: Values) {
  const imperial = v.units === 'imperial';
  const scale = imperial ? 25.4 : 1;
  const run = parse(v.run) * (imperial ? 304.8 : 1000);
  const value = parse(v.amount);
  const reverse = v.direction === 'reverse';
  if (!reverse && v.mode === 'ratio' && value <= 0)
    throw Error('Enter a fall ratio denominator above zero.');
  const drop = reverse
    ? value * scale
    : v.mode === 'ratio'
      ? run / value
      : (run * value) / (v.mode === 'percent' ? 100 : 1000);
  const p = pitch(run, drop);
  const high = (v.high ?? '').trim() ? parse(v.high) : null;
  return {
    ...p,
    run,
    scale,
    imperial,
    high,
    low: high === null ? null : high - Math.abs(drop) / scale,
  };
}

export function fmtSmall(n: number, maxDecimals = 2): string {
  if (!Number.isFinite(n)) throw Error('Try a smaller value.');
  if (n !== 0 && Math.abs(n) < 10 ** -maxDecimals / 2) {
    return n.toLocaleString('en-GB', { maximumSignificantDigits: 4 }).replace('-', '−');
  }
  return fmt(n, maxDecimals);
}

export function patioMarkers(v: Values, spacingRaw: string) {
  const p = slope(v);
  const spacing = parse(spacingRaw);
  if (!Number.isFinite(spacing) || spacing <= 0)
    throw Error('Enter a marker spacing above zero.');
  const runDisplay = p.run / (p.imperial ? 304.8 : 1000);
  const unitDist = p.imperial ? 'ft' : 'm';
  const unitDrop = p.imperial ? 'in' : 'mm';
  const count = Math.ceil(runDisplay / spacing);
  if (count > 200)
    throw Error(`That spacing creates ${count.toLocaleString('en-GB')} rows. Choose a larger spacing (max 200 markers).`);

  const points: number[] = [];
  for (let i = 0; i < count; i++) {
    const d = i * spacing;
    if (d < runDisplay - 1e-9) points.push(d);
  }
  points.push(runDisplay);

  const dropPerUnit = (p.drop / p.scale) / runDisplay;
  const rows = points.map((d) => {
    const dropAt = d * dropPerUnit;
    const distLabel = `${fmtSmall(d, 3)} ${unitDist}`;
    const dropLabel = `${fmtSmall(dropAt, 2)} ${unitDrop}`;
    const levelLabel = p.high === null ? null : `${fmtSmall(p.high - dropAt, 2)} ${unitDrop}`;
    return { distLabel, dropLabel, levelLabel };
  });
  return { rows, hasLevel: p.high !== null, unitDist, unitDrop };
}

export function patioChart(v: Values) {
  const imperial = v.units === 'imperial';
  const reverse = v.direction === 'reverse';
  const unitRun = imperial ? 'ft' : 'm';
  const unitDrop = imperial ? 'in' : 'mm';
  const scale = imperial ? 25.4 : 1;

  if (reverse) {
    let runDisplay = 3;
    try {
      const r = parse(v.run);
      if (r > 0) runDisplay = r;
    } catch { /* fallback to default 3 */ }
    const runMm = runDisplay * (imperial ? 304.8 : 1000);
    const drops = imperial ? patioReverseDropsIn : patioReverseDropsMm;
    return {
      title: 'Measured drop to gradient chart',
      linkLabel: 'Drop to gradient chart ↓',
      caption: `For a horizontal patio length of ${fmtSmall(runDisplay, 3)} ${unitRun}.`,
      headers: [`Drop (${unitDrop})`, 'Gradient', 'Ratio', 'Angle'],
      rows: drops.map((d) => {
        const res = pitch(runMm, d * scale);
        return [
          `${fmtSmall(d, 2)}`,
          `${fmtSmall(res.grade, 2)}%`,
          res.n ? `1 in ${fmtSmall(Math.abs(res.n), 1)}` : 'Flat',
          `${fmtSmall(res.angle, 2)}°`,
        ];
      }),
      activeCol: -1,
    };
  }

  const ratios = [40, 60, 80];
  let customColLabel = '';
  let customRatio = 0;
  let activeCol = -1;
  try {
    const p = slope({ ...v, high: '' });
    if (p.drop !== 0) {
      const absN = Math.abs(p.n);
      const matchedIdx = ratios.findIndex((r) => Math.abs(absN - r) < 0.05);
      if (matchedIdx >= 0) activeCol = matchedIdx + 1;
      else if (v.mode === 'percent') {
        customRatio = absN;
        customColLabel = `${fmtSmall(Math.abs(p.grade), 2)}% (${unitDrop})`;
        activeCol = 4;
      } else if (v.mode === 'rate') {
        customRatio = absN;
        customColLabel = `${fmtSmall(Math.abs(p.grade * 10), 2)} mm/m (${unitDrop})`;
        activeCol = 4;
      } else {
        customRatio = absN;
        customColLabel = `1:${fmtSmall(absN, 1)} (${unitDrop})`;
        activeCol = 4;
      }
    }
  } catch { /* ignore invalid state */ }

  const lengths = imperial ? patioImperialRuns : patioMetricRuns;
  const headers = [
    `Length (${unitRun})`,
    ...ratios.map((r) => `1:${r} (${unitDrop})`),
    ...(customColLabel ? [customColLabel] : []),
  ];
  const rows = lengths.map((len) => {
    const runMm = len * (imperial ? 304.8 : 1000);
    const cells = ratios.map((r) => fmtSmall(runMm / r / scale, 2));
    if (customRatio) cells.push(fmtSmall(runMm / customRatio / scale, 2));
    return [fmtSmall(len, 2), ...cells];
  });
  return {
    title: 'Patio fall chart',
    linkLabel: 'Patio fall chart ↓',
    caption: 'These ratios are common examples — check your paving manufacturer’s instructions before setting levels.',
    headers,
    rows,
    activeCol,
  };
}

export function patioCalculationSteps(v: Values) {
  const p = slope(v);
  const rev = v.direction === 'reverse';
  const unitDist = p.imperial ? 'ft' : 'm';
  const unitDrop = p.imperial ? 'in' : 'mm';
  const runDisplay = p.run / (p.imperial ? 304.8 : 1000);
  const dropDisplay = p.drop / p.scale;

  if (p.drop === 0) {
    return {
      intro: `Patio length is ${fmtSmall(runDisplay, 3)} ${unitDist} with zero slope.`,
      steps: [{ title: 'Level surface', eq: `Total drop = 0 ${unitDrop} (0% · 0°)` }],
      conclusion: 'The patio edges are level — water will not drain automatically.',
    };
  }

  if (rev) {
    const ratioText = `1 in ${fmtSmall(Math.abs(p.n), 2)}`;
    return {
      intro: `Measured drop of ${fmtSmall(dropDisplay, 3)} ${unitDrop} over a horizontal length of ${fmtSmall(runDisplay, 3)} ${unitDist}.`,
      steps: [
        {
          title: 'Step 1 — Convert both measurements to millimetres',
          eq: `Run = ${fmt(p.run, 2)} mm · Drop = ${fmt(p.drop, 2)} mm`,
        },
        {
          title: 'Step 2 — Calculate the gradient percentage',
          eq: `(${fmt(p.drop, 2)} ÷ ${fmt(p.run, 2)}) × 100 = ${fmtSmall(p.grade, 3)}%`,
        },
        {
          title: 'Step 3 — Convert to a ratio',
          eq: `${fmt(p.run, 2)} ÷ ${fmt(Math.abs(p.drop), 2)} = ${fmtSmall(Math.abs(p.n), 2)} → ${ratioText}`,
        },
      ],
      conclusion:
        p.drop < 0
          ? `The surface rises toward the far edge (falls right to left) at ${fmtSmall(Math.abs(p.grade), 2)}% (${ratioText}).`
          : `Your existing patio slope is ${fmtSmall(p.grade, 2)}% (${ratioText}).`,
    };
  }

  const steps: { title: string; eq: string }[] = [];
  if (v.mode === 'ratio') {
    const nVal = parse(v.amount);
    steps.push(
      {
        title: `Step 1 — Convert ${unitDist} to ${unitDrop}`,
        eq: p.imperial
          ? `${fmtSmall(runDisplay, 3)} × 12 = ${fmtSmall(runDisplay * 12, 3)} in`
          : `${fmtSmall(runDisplay, 3)} × 1,000 = ${fmtSmall(runDisplay * 1000, 2)} mm`,
      },
      {
        title: 'Step 2 — Divide by the fall ratio',
        eq: `${fmtSmall(runDisplay * (p.imperial ? 12 : 1000), 2)} ÷ ${fmtSmall(nVal, 3)} = ${fmtSmall(dropDisplay, 3)} ${unitDrop}`,
      },
    );
  } else if (v.mode === 'percent') {
    steps.push(
      {
        title: `Step 1 — Convert length to ${unitDrop}`,
        eq: `${fmtSmall(runDisplay, 3)} ${unitDist} = ${fmtSmall(runDisplay * (p.imperial ? 12 : 1000), 2)} ${unitDrop}`,
      },
      {
        title: 'Step 2 — Multiply by percentage ÷ 100',
        eq: `${fmtSmall(runDisplay * (p.imperial ? 12 : 1000), 2)} × (${fmtSmall(parse(v.amount), 3)} ÷ 100) = ${fmtSmall(dropDisplay, 3)} ${unitDrop}`,
      },
    );
  } else {
    steps.push({
      title: 'Step 1 — Multiply length by fall per metre',
      eq: `${fmtSmall(p.run / 1000, 3)} m × ${fmtSmall(parse(v.amount), 3)} mm/m = ${fmtSmall(p.drop, 3)} mm`,
    });
  }
  if (p.high !== null && p.low !== null) {
    steps.push({
      title: 'Step 3 — Subtract drop from the high edge',
      eq: `${fmtSmall(p.high, 2)} − ${fmtSmall(Math.abs(dropDisplay), 2)} = ${fmtSmall(p.low, 2)} ${unitDrop}`,
    });
  }
  const cmNote = !p.imperial ? ` (${fmtSmall(Math.abs(dropDisplay) / 10, 2)} cm)` : '';
  return {
    intro: `You’ve entered a patio length of ${fmtSmall(runDisplay, 3)} ${unitDist} and a slope of ${v.mode === 'ratio' ? `1 in ${fmtSmall(parse(v.amount), 3)}` : v.mode === 'percent' ? `${fmtSmall(parse(v.amount), 3)}%` : `${fmtSmall(parse(v.amount), 3)} mm/m`}.`,
    steps,
    conclusion:
      p.drop < 0
        ? `The far edge sits ${fmtSmall(Math.abs(dropDisplay), 2)} ${unitDrop}${cmNote} higher (water falls right to left).`
        : `Your patio needs a total drop of ${fmtSmall(dropDisplay, 2)} ${unitDrop}${cmNote} for the selected slope.`,
  };
}

const mm = (m: number, n: number) =>
  slope({ run: String(m), amount: String(n), mode: 'ratio', high: '' });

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
      { id: 'run', label: 'Patio length (m)', value: '3' },
      { id: 'high', label: 'High edge height (mm, optional)', value: '' },
    ],
    [{ id: 'amount', label: 'Fall ratio (1 in…)', value: '60' }],
  ],
  presets: Object.fromEntries(patioRatios.map((r) => [`1:${r}`, String(r)])),
  helper: 'Measure the horizontal distance in the direction you want the water to drain.',
  calculate(v) {
    const p = slope(v);
    const rev = v.direction === 'reverse';
    const unitDrop = p.imperial ? ' in' : ' mm';
    const dropVal = p.drop / p.scale;
    const dropStr = fmtSmall(dropVal, 2) + unitDrop;
    const gradeStr = p.drop ? fmtSmall(p.grade, 2) + '%' : 'Flat';
    const ratioStr = p.drop ? '1 in ' + fmtSmall(Math.abs(p.n), 2) : 'Level';
    const main = rev
      ? p.drop
        ? gradeStr
        : 'Flat'
      : p.drop
        ? dropStr
        : `0${unitDrop} · Flat`;
    const copy = rev
      ? p.drop
        ? `${gradeStr} (${ratioStr})`
        : 'Flat'
      : `${dropStr}${p.drop ? ` (${ratioStr})` : ' · Flat'}`;
    return {
      main,
      copy,
      detail: p.drop
        ? p.drop < 0
          ? `Negative slope — surface rises in the measured direction (water falls right to left).`
          : !p.imperial
            ? `The far edge should be ${fmtSmall(dropVal / 10, 2)} cm lower.`
            : `The far edge should be ${fmtSmall(dropVal, 2)} in lower.`
        : 'The edges are level — no drainage fall.',
      key: !rev && v.mode === 'ratio' ? fmtSmall(parse(v.run), 2) : undefined,
      swap: {
        amount: (rev ? (p.drop > 0 ? p.n : p.grade) : dropVal).toLocaleString('en-GB', {
          useGrouping: false,
          maximumSignificantDigits: 12,
        }),
        direction: rev ? 'forward' : 'reverse',
        mode: rev ? (p.drop > 0 ? 'ratio' : 'percent') : v.mode,
      },
    };
  },
  table: {
    headers: ['Length (m)', '1:40 (mm)', '1:60 (mm)', '1:80 (mm)'],
    rows: patioMetricRuns.map((m) => [
      fmtSmall(m, 2),
      ...[40, 60, 80].map((n) => fmtSmall(mm(m, n).drop, 2)),
    ]),
  },
  guide: {
    formula: 'Drop (mm) = 1,000 × length (m) ÷ N',
    sections: [
      ['How much fall should a patio have?', ''],
      [
        'Patio fall chart',
        'These ratios are common examples — check your paving manufacturer’s instructions before setting levels.',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How do I calculate the slope of a patio?',
        'To find the drop from a ratio, divide the horizontal length by the ratio number. For a 1 in 60 fall over 3 metres, divide 3,000 mm by 60 to get a 50 mm total drop.',
      ],
      [
        'How much fall does a patio need?',
        'UK paving manufacturers commonly reference falls between 1 in 80 (12.5 mm/m) and 1 in 60 (16.7 mm/m), depending on the stone finish and drainage layout. Check your paving instructions before setting levels.',
      ],
      [
        'How do I measure the slope of an existing patio?',
        'Place a spirit level horizontally above the patio, lift one end until level, and measure the vertical gap. Press Swap to enter that gap and the horizontal length.',
      ],
      [
        'How do I work out the height of the lower edge?',
        'Subtract the drop from the high edge height. Enter the optional high edge level above to calculate the low edge automatically from the same reference height.',
      ],
      [
        'What does a negative slope mean?',
        'A negative slope means the far edge is higher than the starting edge, so water runs right to left. Enter a signed grade or use Swap with a negative drop.',
      ],
      [
        'How much is a 1 in 80 fall per metre?',
        'A 1 in 80 fall means a drop of 12.5 mm per metre. Over a 4-metre patio, the total drop is 50 mm.',
      ],
      [
        'What is a 2% slope in millimetres?',
        'A 2% slope means a drop of 20 mm for every metre of horizontal distance. This is equivalent to a fall of 1 in 50.',
      ],
    ],
    sources: [
      [
        'Bradstone · 5 common patio mistakes and how to avoid them',
        'https://www.bradstone.com/homeowner/blog/5-common-patio-mistakes-and-how-to-avoid-them',
      ],
      [
        'Marshalls · Indian Sandstone Paving Installation Details',
        'https://media.marshalls.co.uk/image/upload/v1559140827/Indian-Sandstone-Paving-Installation-Details-January-2019.pdf',
      ],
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
