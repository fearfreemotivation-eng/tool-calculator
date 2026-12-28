import { parse } from './convert';
import { exact } from './exact';
import type { ToolForm, Values } from './toolForm';

export const voltagePresets: Record<string, number[]> = {
  dc: [5, 12, 24, 48],
  single: [110, 120, 230, 240],
  three: [208, 380, 400, 415],
};

export const currentPresets: [label: string, value: string][] = [
  ['1 A', '1'],
  ['3 A', '3'],
  ['5 A', '5'],
  ['10 A', '10'],
  ['13 A', '13'],
  ['16 A', '16'],
];

export const wattPresets: [label: string, value: string][] = [
  ['100 W', '100'],
  ['500 W', '500'],
  ['1 kW', '1000'],
  ['1.5 kW', '1500'],
  ['2 kW', '2000'],
  ['3 kW', '3000'],
];

export const powerForwardAmps = [0.5, 1, 2, 3, 5, 6, 8, 10, 13, 16, 20, 25, 32, 40, 50];
export const powerReverseWatts = [50, 100, 250, 500, 750, 1000, 1150, 1500, 2000, 2300, 2500, 2990, 3000, 5000, 10000];

export function powerAt(amps: number, volts: number, pf = 1, three = false) {
  const va = (three ? Math.sqrt(3) : 1) * volts * amps;
  return { va, watts: va * pf };
}

export function fmtPower(n: number, maxDecimals = 2, group = true): string {
  if (!Number.isFinite(n)) throw Error('Try a smaller number.');
  const rounded = n.toLocaleString('en-GB', {
    useGrouping: group,
    maximumFractionDigits: maxDecimals,
    minimumFractionDigits: 0,
  });
  return Number(rounded.replaceAll(',', '')) === 0 ? '0' : rounded.replace('-', '−');
}

export function fmtApparent(va: number, three: boolean): string {
  if (three && va >= 1000) return fmtPower(va / 1000, 2) + ' kVA';
  return fmtPower(va, 2) + ' VA';
}

export interface PowerState {
  amount: number;
  volts: number;
  mode: 'single' | 'dc' | 'three';
  ac: boolean;
  three: boolean;
  reverse: boolean;
  unknown: boolean;
  pf: number;
  amps: number;
  va: number;
  watts: number;
}

export function readPower(v: Values): PowerState {
  const mode = (v.mode === 'dc' || v.mode === 'three' ? v.mode : 'single') as 'single' | 'dc' | 'three';
  const ac = mode !== 'dc';
  const three = mode === 'three';
  const reverse = v.direction === 'reverse';
  const volts = parse(v.volts);
  if (volts <= 0) throw Error('Voltage must be above zero.');
  const amount = parse(v.amount);
  if (amount < 0) throw Error('Enter zero or more.');
  const unknown = ac && !(v.factor ?? '').trim();
  const pf = ac ? (unknown ? 0 : parse(v.factor)) : 1;
  if (pf < 0 || pf > 1) throw Error('Power factor must be between 0 and 1.');
  if (reverse && ac && (!pf || unknown))
    throw Error('Enter a power factor above zero to find amps.');
  const amps = reverse ? amount / powerAt(1, volts, pf, three).watts : amount;
  if (!Number.isFinite(amps)) throw Error('Try a smaller number.');
  const { va, watts } = powerAt(amps, volts, pf, three);
  if (!Number.isFinite(va) || !Number.isFinite(watts)) throw Error('Try a smaller number.');
  return { amount, volts, mode, ac, three, reverse, unknown, pf, amps, va, watts };
}

export function powerCost(watts: number, hoursRaw: string, ratePenceRaw: string) {
  let hours: number;
  try {
    hours = parse(hoursRaw);
  } catch {
    throw Error('Enter daily usage between 0 and 24 hours.');
  }
  if (hours < 0 || hours > 24) throw Error('Enter daily usage between 0 and 24 hours.');
  let rate: number;
  try {
    rate = parse(ratePenceRaw);
  } catch {
    throw Error('Enter an electricity rate of zero or more pence per kWh.');
  }
  if (rate < 0) throw Error('Enter an electricity rate of zero or more pence per kWh.');
  if (Math.abs(watts) >= 1e18) throw Error('Try a smaller power value for running cost.');
  const wattsEx = exact(watts.toFixed(12));
  const hoursEx = exact(hoursRaw);
  const rateEx = exact(ratePenceRaw);
  const kwEx = wattsEx.over(1000);
  const hourlyEx = kwEx.times(rateEx).over(100);
  const dailyKwhEx = kwEx.times(hoursEx);
  const dailyEx = dailyKwhEx.times(rateEx).over(100);
  const month30Ex = dailyKwhEx.times(30).times(rateEx).over(100);
  const annualEx = dailyKwhEx.times(365).times(rateEx).over(100);
  const gbp = (ex: typeof kwEx) => {
    const [w, f = ''] = ex.show(2).split('.');
    return '£' + w + '.' + f.padEnd(2, '0');
  };
  return {
    hourlyText: gbp(hourlyEx),
    dailyText: gbp(dailyEx),
    month30Text: gbp(month30Ex),
    annualText: gbp(annualEx),
    dailyKwhText: dailyKwhEx.show(3) + ' kWh',
    hourly: Number(hourlyEx.n) / Number(hourlyEx.d),
    daily: Number(dailyEx.n) / Number(dailyEx.d),
    month30: Number(month30Ex.n) / Number(month30Ex.d),
    annual: Number(annualEx.n) / Number(annualEx.d),
    dailyKwh: Number(dailyKwhEx.n) / Number(dailyKwhEx.d),
  };
}

export interface CalcStep {
  title: string;
  note?: string;
  equation: string;
}

export function powerCalculation(s: PowerState): {
  heading: string;
  formula: string;
  steps: CalcStep[];
  result: string;
} {
  const vStr = fmtPower(s.volts, 4);
  const pfStr = fmtPower(s.pf, 4);
  const aStr = fmtPower(s.amps, 4);
  const wStr = fmtPower(s.watts, 2);
  const vaStr = fmtPower(s.va, 2);
  const kwStr = fmtPower(s.watts / 1000, 4);

  if (!s.reverse) {
    if (!s.ac) {
      return {
        heading: `${vStr} V DC, ${aStr} A`,
        formula: 'P = V × I',
        steps: [
          { title: 'Step 1 — Multiply volts by amps', equation: `${vStr} × ${aStr} = ${wStr} W` },
          { title: 'Step 2 — Convert watts to kilowatts', equation: `${wStr} ÷ 1,000 = ${kwStr} kW` },
        ],
        result: `The DC power is ${wStr} watts (${kwStr} kW).`,
      };
    }
    if (s.three) {
      const steps: CalcStep[] = [
        {
          title: 'Step 1 — Multiply √3, line-to-line voltage and current',
          note: 'Balanced three-phase uses √3 (approximately 1.7321).',
          equation: `√3 × ${vStr} × ${aStr} ≈ ${vaStr} VA`,
        },
      ];
      if (s.unknown) {
        return {
          heading: `${vStr} V three-phase AC, ${aStr} A (PF unknown)`,
          formula: 'S = √3 × VLL × I',
          steps,
          result: `Apparent power is approximately ${fmtApparent(s.va, true)}. Enter a power factor to find real power in watts.`,
        };
      }
      steps.push(
        { title: 'Step 2 — Apply the power factor', equation: `${vaStr} × ${pfStr} ≈ ${wStr} W` },
        { title: 'Step 3 — Convert watts to kilowatts', equation: `${wStr} ÷ 1,000 = ${kwStr} kW` },
      );
      return {
        heading: `${vStr} V three-phase AC, ${aStr} A, PF ${pfStr}`,
        formula: 'P = √3 × VLL × I × PF',
        steps,
        result: `The real power is approximately ${wStr} watts (${kwStr} kW).`,
      };
    }
    // Single-phase AC
    const steps: CalcStep[] = [
      { title: 'Step 1 — Multiply volts by amps', equation: `${vStr} × ${aStr} = ${vaStr} VA` },
    ];
    if (s.unknown) {
      return {
        heading: `${vStr} V single-phase AC, ${aStr} A (PF unknown)`,
        formula: 'S = V × I',
        steps,
        result: `Apparent power is ${vaStr} VA. Enter a power factor to find real power in watts.`,
      };
    }
    steps.push(
      { title: 'Step 2 — Apply the power factor', equation: `${vaStr} × ${pfStr} = ${wStr} W` },
      { title: 'Step 3 — Convert watts to kilowatts', equation: `${wStr} ÷ 1,000 = ${kwStr} kW` },
    );
    return {
      heading: `${vStr} V single-phase AC, ${aStr} A, PF ${pfStr}`,
      formula: 'P = V × I × PF',
      steps,
      result: `The real power is ${wStr} watts (${kwStr} kW).`,
    };
  }

  // Reverse (W -> A)
  const wInput = fmtPower(s.amount, 2);
  if (!s.ac) {
    return {
      heading: `${wInput} W at ${vStr} V DC`,
      formula: 'I = P ÷ V',
      steps: [{ title: 'Step 1 — Divide watts by volts', equation: `${wInput} ÷ ${vStr} = ${aStr} A` }],
      result: `The DC current is ${aStr} amps.`,
    };
  }
  const denom = powerAt(1, s.volts, s.pf, s.three).watts;
  const denomStr = fmtPower(denom, 4);
  if (s.three) {
    return {
      heading: `${wInput} W at ${vStr} V three-phase AC, PF ${pfStr}`,
      formula: 'I = P ÷ (√3 × VLL × PF)',
      steps: [
        { title: 'Step 1 — Multiply √3, voltage and power factor', equation: `√3 × ${vStr} × ${pfStr} ≈ ${denomStr}` },
        { title: 'Step 2 — Divide watts by that value', equation: `${wInput} ÷ ${denomStr} ≈ ${aStr} A` },
      ],
      result: `The line current is approximately ${aStr} amps.`,
    };
  }
  return {
    heading: `${wInput} W at ${vStr} V single-phase AC, PF ${pfStr}`,
    formula: 'I = P ÷ (V × PF)',
    steps: [
      { title: 'Step 1 — Multiply voltage by power factor', equation: `${vStr} × ${pfStr} = ${denomStr}` },
      { title: 'Step 2 — Divide watts by that value', equation: `${wInput} ÷ ${denomStr} = ${aStr} A` },
    ],
    result: `The current is ${aStr} amps.`,
  };
}

export function powerChart(v: Values): {
  title: string;
  linkLabel: string;
  caption: string;
  headers: string[];
  rows: string[][];
  activeKey: string;
  key: string;
} {
  const mode = (v.mode === 'dc' || v.mode === 'three' ? v.mode : 'single') as 'single' | 'dc' | 'three';
  const ac = mode !== 'dc';
  const three = mode === 'three';
  const reverse = v.direction === 'reverse';
  let volts = 230;
  try {
    const parsedV = parse(v.volts);
    if (parsedV > 0) volts = parsedV;
  } catch { /* fallback to 230 V for chart display when volts input invalid */ }
  const unknown = ac && !(v.factor ?? '').trim();
  let pf = 1;
  if (ac && !unknown) {
    try {
      const parsedPf = parse(v.factor);
      if (parsedPf >= 0 && parsedPf <= 1) pf = parsedPf;
    } catch { /* keep default 1 */ }
  }
  let activeKey = '';
  try {
    const parsedAmt = parse(v.amount);
    if (parsedAmt >= 0) activeKey = fmtPower(parsedAmt, 4);
  } catch { /* no highlight */ }

  const supplyName =
    mode === 'dc' ? 'DC' : mode === 'three' ? 'balanced three-phase AC' : 'single-phase AC';
  const vLabel = fmtPower(volts, 2) + ' V ' + supplyName;
  const pfLabel = fmtPower(pf, 4);

  if (!reverse) {
    if (!ac) {
      return {
        title: 'Amps to watts conversion chart',
        linkLabel: 'Amps to watts conversion chart ↓',
        caption: `${vLabel}. Power = volts × amps.`,
        headers: ['Amps (A)', 'Power (W)', 'Power (kW)'],
        rows: powerForwardAmps.map((a) => {
          const w = powerAt(a, volts, 1, false).watts;
          return [fmtPower(a, 2), fmtPower(w, 2), fmtPower(w / 1000, 4)];
        }),
        activeKey,
        key: `f-dc-${volts}`,
      };
    }
    if (unknown) {
      return {
        title: 'Amps to VA reference chart',
        linkLabel: 'Amps to VA reference chart ↓',
        caption: `${vLabel} with unknown power factor. Showing apparent power (VA), not real watts.`,
        headers: ['Amps (A)', 'Apparent (VA)', 'Apparent (kVA)'],
        rows: powerForwardAmps.map((a) => {
          const { va } = powerAt(a, volts, 0, three);
          return [fmtPower(a, 2), fmtPower(va, 2), fmtPower(va / 1000, 3)];
        }),
        activeKey,
        key: `f-${mode}-${volts}-va`,
      };
    }
    const compare = pf === 1 || pf === 0.8;
    return {
      title: 'Amps to watts conversion chart',
      linkLabel: 'Amps to watts conversion chart ↓',
      caption: compare
        ? `${vLabel}. Current setting: PF ${pfLabel}. Showing PF 1 and PF 0.8 for comparison.`
        : `${vLabel}. Real power at selected PF ${pfLabel} compared with PF 1 (VA).`,
      headers: compare
        ? ['Amps (A)', 'W at PF 1', 'W at PF 0.8']
        : ['Amps (A)', `W at PF ${pfLabel}`, 'W at PF 1'],
      rows: powerForwardAmps.map((a) => [
        fmtPower(a, 2),
        fmtPower(powerAt(a, volts, compare ? 1 : pf, three).watts, 2),
        fmtPower(powerAt(a, volts, compare ? 0.8 : 1, three).watts, 2),
      ]),
      activeKey,
      key: `f-${mode}-${volts}-${pfLabel}`,
    };
  }

  // Reverse (watts -> amps)
  if (!ac) {
    return {
      title: 'Watts to amps conversion chart',
      linkLabel: 'Watts to amps conversion chart ↓',
      caption: `${vLabel}. Current = watts ÷ volts.`,
      headers: ['Watts (W)', 'Current (A)', 'Power (kW)'],
      rows: powerReverseWatts.map((w) => [
        fmtPower(w, 0),
        fmtPower(w / volts, 3),
        fmtPower(w / 1000, 3),
      ]),
      activeKey,
      key: `r-dc-${volts}`,
    };
  }
  if (unknown || pf === 0) {
    return {
      title: 'VA to amps reference chart',
      linkLabel: 'VA to amps reference chart ↓',
      caption: `${vLabel}. Enter a positive power factor to convert real watts to amps. Showing apparent power (VA).`,
      headers: ['Apparent (VA)', 'Current (A)', 'Apparent (kVA)'],
      rows: powerReverseWatts.map((va) => [
        fmtPower(va, 0),
        fmtPower(va / powerAt(1, volts, 1, three).va, 3),
        fmtPower(va / 1000, 3),
      ]),
      activeKey: '',
      key: `r-${mode}-${volts}-va`,
    };
  }
  const compare = pf === 1 || pf === 0.8;
  return {
    title: 'Watts to amps conversion chart',
    linkLabel: 'Watts to amps conversion chart ↓',
    caption: compare
      ? `${vLabel}. Current setting: PF ${pfLabel}. Showing PF 1 and PF 0.8 for comparison.`
      : `${vLabel}. Current at selected PF ${pfLabel} compared with PF 1.`,
    headers: compare
      ? ['Watts (W)', 'A at PF 1', 'A at PF 0.8']
      : ['Watts (W)', `A at PF ${pfLabel}`, 'A at PF 1'],
    rows: powerReverseWatts.map((w) => [
      fmtPower(w, 0),
      fmtPower(w / powerAt(1, volts, compare ? 1 : pf, three).watts, 3),
      fmtPower(w / powerAt(1, volts, compare ? 0.8 : 1, three).watts, 3),
    ]),
    activeKey,
    key: `r-${mode}-${volts}-${pfLabel}`,
  };
}

export const power: ToolForm = {
  rows: [
    [
      {
        id: 'mode',
        label: 'Supply',
        value: 'single',
        options: {
          single: 'Single-phase AC',
          dc: 'DC',
          three: 'Balanced three-phase AC',
        },
      },
    ],
    [
      { id: 'volts', label: 'Volts (V)', value: '230' },
      {
        id: 'factor',
        label: 'Power factor',
        value: '1',
        when: { mode: 'single three' },
      },
    ],
    [{ id: 'amount', label: 'Amps (A)', value: '5' }],
  ],
  presets: Object.fromEntries(currentPresets),
  helper: 'Not sure about the power factor? Check your appliance label or leave this field blank to see apparent power (VA).',
  calculate(v) {
    const s = readPower(v);
    if (s.unknown) {
      return {
        main: fmtPower(s.va, 2) + ' VA',
        copy: fmtPower(s.va, 2) + ' VA',
        detail: 'Apparent power only · Leave power factor blank if unknown, or enter a value from 0 to 1 for watts.',
      };
    }
    const kw = fmtPower(s.watts / 1000, s.watts >= 100 ? 2 : 4);
    const apparent = s.ac ? ' · Apparent power: ' + fmtApparent(s.va, s.three) : '';
    const pfNote = s.ac && s.pf === 1 ? '\nPF 1 is an example setting — check your appliance label.' : '';
    return {
      main: s.reverse ? fmtPower(s.amps, 3) + ' A' : fmtPower(s.watts, 2) + ' W',
      copy: s.reverse ? fmtPower(s.amps, 6) + ' A' : fmtPower(s.watts, 2) + ' W',
      detail: `${kw} kW${apparent}${pfNote}`,
      key: fmtPower(s.amount, 4),
      swap: s.pf
        ? {
            amount: (s.reverse ? s.amps : s.watts).toLocaleString('en-GB', {
              useGrouping: false,
              maximumSignificantDigits: 12,
            }),
            direction: s.reverse ? 'forward' : 'reverse',
          }
        : undefined,
    };
  },
  table: powerChart({ mode: 'single', volts: '230', factor: '1', amount: '5', direction: 'forward' }),
  guide: {
    formula: 'Watts = Volts × Amps × Power factor',
    sections: [
      ['How to convert amps to watts', ''],
      [
        'Amps to watts conversion chart',
        '230 V single-phase AC. Current setting: PF 1. Showing PF 1 and PF 0.8 for comparison.',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How do I convert amps to watts?',
        'Multiply amps by volts for DC. For single-phase AC, multiply amps by volts and power factor. For balanced three-phase AC, also multiply by √3 using line-to-line voltage.',
      ],
      [
        'How many watts is 13 amps at 230 volts?',
        'On single-phase AC, 13 A at 230 V is 2,990 W at power factor 1, or 2,392 W at power factor 0.8. Real watts depend on the appliance’s power factor.',
      ],
      [
        'How do I calculate amps from watts and volts?',
        'For DC, divide watts by volts — for example, 60 W at 12 V DC gives 5 A. For single-phase AC, divide by voltage × power factor. For balanced three-phase AC, include √3 in the divisor.',
      ],
      [
        'Why does the calculator show VA instead of watts?',
        'Voltage multiplied by current gives apparent power in volt-amperes (VA). When the AC power factor is blank, the real power in watts is unknown, so only VA is shown.',
      ],
      [
        'Which voltage do I use for three-phase power?',
        'Use the RMS line-to-line voltage and line current for a balanced load. Multiply by √3 to find VA, then by the power factor for real power in watts.',
      ],
    ],
    sources: [
      [
        'Schneider Electric · Real, reactive and apparent power',
        'https://www.electrical-installation.org/enwiki/Definition_of_reactive_power',
      ],
    ],
  },
};
