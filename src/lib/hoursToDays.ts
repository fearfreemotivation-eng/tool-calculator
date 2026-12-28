import { exact, type Exact } from './exact';
import { places, type Answer, type ToolForm, type Values } from './toolForm';

export const hoursToDaysPresets = [10, 24, 48, 72, 120, 150];
export const daysToHoursPresets = [1, 2, 5, 7, 14, 30];
export const hoursChartValues = [
  1, 2, 5, 8, 10, 12, 18, 24, 30, 36, 48, 60, 72, 96, 100, 120, 144, 150, 168,
  200, 240, 360, 500, 720, 1000,
];
export const daysChartValues = [
  0.25, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 10, 14, 21, 30, 45, 60, 90, 100,
  180, 365,
];

const fractionGlyphs: Record<string, string> = {
  '¼': '1/4',
  '½': '1/2',
  '¾': '3/4',
  '⅓': '1/3',
  '⅔': '2/3',
  '⅛': '1/8',
  '⅜': '3/8',
  '⅝': '5/8',
  '⅞': '7/8',
};

/** Parse whole numbers, grouped thousands, decimals or common fractions into an Exact ratio. */
export function parseDurationExact(raw: string, unitLabel = 'number'): Exact {
  let s = raw.trim().replaceAll('−', '-');
  if (!s) throw Error(`Enter a valid ${unitLabel}.`);
  if (s.startsWith('-')) throw Error('Duration cannot be negative.');
  for (const [glyph, frac] of Object.entries(fractionGlyphs)) {
    if (s.endsWith(glyph)) {
      const lead = s.slice(0, -1).trim();
      s = lead ? `${lead} ${frac}` : frac;
      break;
    }
  }
  const mixed = /^(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
  if (mixed) {
    const den = exact(mixed[3]);
    if (!den.n) throw Error('Fraction denominator cannot be zero.');
    return exact(mixed[1]).plus(exact(mixed[2]).over(den));
  }
  const simple = /^(\d+)\s*\/\s*(\d+)$/.exec(s);
  if (simple) {
    const den = exact(simple[2]);
    if (!den.n) throw Error('Fraction denominator cannot be zero.');
    return exact(simple[1]).over(den);
  }
  return exact(s);
}

const pluralWord = (n: bigint, word: string) =>
  `${n.toLocaleString('en-GB')} ${word}${n === 1n ? '' : 's'}`;

/** Display exact decimal rounded to `dp`, preserving significance for very small positive values. */
export function showSmart(value: Exact, dp = 2, group = true): string {
  if (value.n === 0n) return '0';
  const scale = 10n ** BigInt(dp);
  if (2n * value.n * scale < value.d) {
    return value.show(Math.max(dp + 2, 6), group);
  }
  return value.show(dp, group);
}

/** Human-readable days/hours/minutes/seconds breakdown with exact rounding and zero-suppression. */
export function formatHoursBreakdown(totalHours: Exact): string {
  if (totalHours.n === 0n) return '0 hours';
  const totalSec = totalHours.times(3600);
  // Keep sub-second values visible without turning into "0 seconds"
  if (totalSec.n * 2n < totalSec.d) {
    return `${totalSec.show(6)} seconds`;
  }
  const roundedSec = (2n * totalSec.n + totalSec.d) / (2n * totalSec.d);
  const d = roundedSec / 86400n;
  const h = (roundedSec % 86400n) / 3600n;
  const m = (roundedSec % 3600n) / 60n;
  const s = roundedSec % 60n;
  const parts: string[] = [];
  if (d > 0n) parts.push(pluralWord(d, 'day'));
  if (h > 0n) parts.push(pluralWord(h, 'hour'));
  if (m > 0n) parts.push(pluralWord(m, 'minute'));
  if (s > 0n && d === 0n && parts.length < 2) parts.push(pluralWord(s, 'second'));
  else if (s > 0n && d > 0n && h === 0n && m === 0n) parts.push(pluralWord(s, 'second'));
  return parts.length ? parts.join(' ') : `${totalSec.show(6)} seconds`;
}

/** Human-readable total hours (for reverse mode), omitting zero trailing parts. */
export function formatHoursValue(totalHours: Exact, dp = 2): string {
  const num = showSmart(totalHours, dp);
  const isOne = totalHours.n === totalHours.d;
  return `${num} ${isOne ? 'hour' : 'hours'}`;
}

export function readHoursToDays(v: Values) {
  const reverse = v.direction === 'reverse';
  const dp = Math.min(Math.max(Number(v.places ?? 2), 0), 10);
  if (!Number.isInteger(dp)) throw Error('Choose a valid decimal precision.');
  if (reverse) {
    const d = parseDurationExact(v.amount, 'number of days');
    const extraRaw = (v.extraHours ?? '').trim();
    const extraH = extraRaw ? parseDurationExact(extraRaw, 'number of hours') : exact(0);
    const totalHours = d.times(24).plus(extraH);
    const totalDays = totalHours.over(24);
    return { reverse, dp, inputDays: d, extraHours: extraH, totalHours, totalDays };
  }
  const totalHours = parseDurationExact(v.amount, 'number of hours');
  const totalDays = totalHours.over(24);
  return { reverse, dp, inputDays: totalDays, extraHours: exact(0), totalHours, totalDays };
}

export function computeWorkingDays(totalHours: Exact, hoursPerDayRaw: string) {
  const perDay = parseDurationExact(hoursPerDayRaw, 'working day length');
  if (perDay.n === 0n) throw Error('Enter a working day length above zero.');
  const decimalDays = totalHours.over(perDay);
  const fullDays = (totalHours.n * perDay.d) / (totalHours.d * perDay.n);
  const remHours = totalHours.minus(perDay.times(fullDays));
  const remMinutes = remHours.times(60);
  let text = '';
  if (totalHours.n === 0n) {
    text = '0 working days';
  } else if (remHours.n === 0n) {
    text = pluralWord(fullDays, 'working day');
  } else {
    const remParts: string[] = [];
    const wholeRemH = remHours.floor();
    const remSec = remHours.times(3600);
    const roundedRemSec = (2n * remSec.n + remSec.d) / (2n * remSec.d);
    const rh = roundedRemSec / 3600n;
    const rm = (roundedRemSec % 3600n) / 60n;
    const rs = roundedRemSec % 60n;
    if (rh > 0n) remParts.push(pluralWord(rh, 'hour'));
    if (rm > 0n) remParts.push(pluralWord(rm, 'minute'));
    if (rs > 0n && rh === 0n && rm === 0n) remParts.push(pluralWord(rs, 'second'));
    const remLabel = remParts.length
      ? remParts.join(' ')
      : wholeRemH === 0n
        ? `${remMinutes.show(2)} minutes`
        : `${remHours.show(2)} hours`;
    text = fullDays > 0n
      ? `${pluralWord(fullDays, 'working day')} and ${remLabel}`
      : remLabel;
  }
  return {
    perDay,
    decimalDays,
    fullDays,
    remHours,
    text,
    decimalText: `${showSmart(decimalDays, 2)} working ${decimalDays.n === decimalDays.d ? 'day' : 'days'}`,
  };
}

export function futureLocalTime(startDateISO: string, startTimeHHMM: string, totalHours: Exact) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDateISO.trim()))
    throw Error('Enter a valid starting date.');
  const tm = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(startTimeHHMM.trim());
  if (!tm) throw Error('Enter a valid starting time (00:00 to 23:59).');
  const [y, m, d] = startDateISO.split('-').map(Number);
  const start = new Date(y, m - 1, d, Number(tm[1]), Number(tm[2]), 0, 0);
  if (
    start.getFullYear() !== y ||
    start.getMonth() !== m - 1 ||
    start.getDate() !== d
  )
    throw Error('Enter a valid starting date.');
  const elapsedMs = Number(totalHours.times(3600000).n) / Number(totalHours.times(3600000).d);
  if (!Number.isFinite(elapsedMs) || Math.abs(elapsedMs) > 8e15)
    throw Error('Duration is too large to calculate a calendar date.');
  const end = new Date(start.getTime() + Math.round(elapsedMs));
  const dateFmt = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const timeFmt = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const tzName =
    new Intl.DateTimeFormat('en-GB', { timeZoneName: 'short' })
      .formatToParts(end)
      .find((p) => p.type === 'timeZoneName')?.value ?? '';
  const startTz =
    new Intl.DateTimeFormat('en-GB', { timeZoneName: 'short' })
      .formatToParts(start)
      .find((p) => p.type === 'timeZoneName')?.value ?? '';
  const dstCrossed = start.getTimezoneOffset() !== end.getTimezoneOffset();
  return {
    dateLabel: dateFmt.format(end),
    timeLabel: timeFmt.format(end),
    weekdayLabel: new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(end),
    tzName,
    startTz,
    dstCrossed,
    endISO: `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`,
  };
}

export function hoursMoreUnits(totalHours: Exact) {
  const weeks = totalHours.over(168);
  const minutes = totalHours.times(60);
  const seconds = totalHours.times(3600);
  return {
    weeks: `${showSmart(weeks, 6)} ${weeks.n === weeks.d ? 'week' : 'weeks'}`,
    minutes: `${showSmart(minutes, 2)} ${minutes.n === minutes.d ? 'minute' : 'minutes'}`,
    seconds: `${showSmart(seconds, 2)} ${seconds.n === seconds.d ? 'second' : 'seconds'}`,
  };
}

export function hoursCalculationSteps(v: Values) {
  const r = readHoursToDays(v);
  if (r.reverse) {
    const dayStr = r.inputDays.full();
    const extraStr = r.extraHours.full();
    const fromDays = r.inputDays.times(24).full();
    const totalStr = r.totalHours.full();
    return {
      heading: r.extraHours.n
        ? `How we converted ${dayStr} ${r.inputDays.n === r.inputDays.d ? 'day' : 'days'} and ${extraStr} ${r.extraHours.n === r.extraHours.d ? 'hour' : 'hours'} into hours`
        : `How we converted ${dayStr} ${r.inputDays.n === r.inputDays.d ? 'day' : 'days'} into hours`,
      steps: [
        {
          title: 'Step 1 — Multiply days by 24',
          note: 'Each standard day contains 24 hours.',
          eq: `${dayStr} × 24 = ${fromDays} hours`,
        },
        ...(r.extraHours.n
          ? [
              {
                title: 'Step 2 — Add the remaining hours',
                note: 'Add the extra hours to the total from full or decimal days.',
                eq: `${fromDays} + ${extraStr} = ${totalStr} hours`,
              },
            ]
          : []),
      ],
      conclusion: `So, the total duration is ${formatHoursValue(r.totalHours, r.dp)}.`,
    };
  }

  const hStr = r.totalHours.full();
  if (r.totalHours.n === 0n) {
    return {
      heading: 'How we converted 0 hours into days',
      steps: [
        {
          title: 'Step 1 — Divide by 24',
          note: 'There are 24 hours in a standard day.',
          eq: '0 ÷ 24 = 0 days',
        },
      ],
      conclusion: 'So, 0 hours equals 0 days.',
    };
  }
  const fullDays = r.totalDays.floor();
  const usedHours = exact(fullDays).times(24);
  const remHours = r.totalHours.minus(usedHours);
  const decStr = showSmart(r.totalDays, r.dp);
  const breakdown = formatHoursBreakdown(r.totalHours);
  return {
    heading: `How we converted ${hStr} ${r.totalHours.n === r.totalHours.d ? 'hour' : 'hours'} into days`,
    steps: [
      {
        title: fullDays > 0n ? 'Step 1 — Find the number of full days' : 'Step 1 — Divide hours by 24',
        note: 'There are 24 hours in a day. Divide your hours by 24.',
        eq: `${hStr} ÷ 24 = ${decStr} ${r.totalDays.n === r.totalDays.d ? 'day' : 'days'}`,
      },
      ...(fullDays > 0n
        ? [
            {
              title: 'Step 2 — Find the remaining hours',
              note: `${pluralWord(fullDays, 'full day')} account for ${usedHours.full()} hours.`,
              eq: `${hStr} − ${usedHours.full()} = ${remHours.full()} ${remHours.n === remHours.d ? 'hour' : 'hours'}`,
            },
          ]
        : [
            {
              title: 'Step 2 — Compare with a full day',
              note: `Because ${hStr} is less than 24, there are no full days yet.`,
              eq: `${hStr} hours ≈ ${decStr} days`,
            },
          ]),
    ],
    conclusion:
      fullDays > 0n
        ? `So, ${hStr} ${r.totalHours.n === r.totalHours.d ? 'hour' : 'hours'} is ${breakdown}.`
        : `So, ${hStr} ${r.totalHours.n === r.totalHours.d ? 'hour' : 'hours'} is ${decStr} days (less than 1 full day).`,
  };
}

export function hoursToDaysChart(reverse = false) {
  if (reverse) {
    return {
      title: 'Days to hours conversion chart',
      linkLabel: 'Days to hours conversion chart ↓',
      headers: ['Days', 'Hours', 'Minutes'],
      rows: daysChartValues.map((d) => {
        const dEx = exact(d);
        return [
          `${dEx.full()} ${d === 1 ? 'day' : 'days'}`,
          `${dEx.times(24).full()} h`,
          `${dEx.times(1440).full()} min`,
        ];
      }),
    };
  }
  return {
    title: 'Hours to days conversion chart',
    linkLabel: 'Hours to days conversion chart ↓',
    headers: ['Hours', 'Days and hours', 'Decimal days'],
    rows: hoursChartValues.map((h) => {
      const hEx = exact(h);
      const dEx = hEx.over(24);
      return [
        hEx.full(),
        formatHoursBreakdown(hEx),
        h < 24 ? showSmart(dEx, 3) : showSmart(dEx, 2),
      ];
    }),
  };
}

export const hoursToDays: ToolForm = {
  rows: [
    [
      {
        id: 'amount',
        label: 'Hours',
        value: '150',
        kind: 'fraction',
      },
      {
        id: 'extraHours',
        label: 'Additional hours (optional)',
        value: '',
        kind: 'fraction',
        when: { direction: 'reverse' },
      },
      places(6, 2),
    ],
  ],
  presets: Object.fromEntries(hoursToDaysPresets.map((n) => [`${n} h`, String(n)])),
  helper: 'Enter whole hours, decimals (e.g. 12.5) or fractions (e.g. 1/2).',
  calculate(v): Answer {
    const r = readHoursToDays(v);
    if (r.reverse) {
      const main = formatHoursValue(r.totalHours, r.dp);
      const decDays = `${showSmart(r.totalDays, r.dp)} ${r.totalDays.n === r.totalDays.d ? 'day' : 'days'}`;
      return {
        main,
        copy: `${r.totalHours.full(false)} hours`,
        detail: `${formatHoursBreakdown(r.totalHours)} (${decDays})`,
        key: r.extraHours.n === 0n ? `${r.inputDays.full()} ${r.inputDays.n === r.inputDays.d ? 'day' : 'days'}` : undefined,
        swap: {
          direction: 'forward',
          amount: r.totalHours.full(false),
          extraHours: '',
        },
      };
    }
    const lessThanDay = r.totalHours.n > 0n && r.totalDays.n < r.totalDays.d;
    const decText = `${showSmart(r.totalDays, r.dp)} ${r.totalDays.n === r.totalDays.d ? 'day' : 'days'}`;
    const main = lessThanDay ? `${decText}` : formatHoursBreakdown(r.totalHours);
    const detail = lessThanDay
      ? `${formatHoursBreakdown(r.totalHours)} (less than one full day)`
      : decText;
    return {
      main,
      copy: lessThanDay
        ? `${decText} (${formatHoursBreakdown(r.totalHours)})`
        : `${main} (${decText})`,
      detail,
      key: r.totalHours.full(),
      swap: {
        direction: 'reverse',
        amount: r.totalDays.full(false),
        extraHours: '',
      },
    };
  },
  table: {
    headers: ['Hours', 'Days and hours', 'Decimal days'],
    rows: hoursToDaysChart(false).rows,
  },
  guide: {
    formula: 'Days = Hours ÷ 24',
    sections: [
      ['How to convert hours to days', ''],
      [
        'Hours to days conversion chart',
        'Based on standard 24-hour days. Select Swap above to view the Days to hours chart.',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How many hours are in a day?',
        'There are 24 hours in a standard civil day, which equals 1,440 minutes or 86,400 seconds. During daylight-saving clock changes, a single local day can have 23 or 25 elapsed hours.',
      ],
      [
        'How many days is 72 hours?',
        '72 hours equals exactly 3 days because 72 ÷ 24 = 3.',
      ],
      [
        'How many days is 100 hours?',
        '100 hours equals 4 days and 4 hours, or approximately 4.17 days. Four full days account for 96 hours, leaving 4 hours remaining.',
      ],
      [
        'How do I convert decimal days into hours?',
        'Multiply the decimal part of the days by 24. For example, in 6.25 days, 0.25 × 24 = 6 hours, so 6.25 days is 6 days and 6 hours.',
      ],
      [
        'How many working days is 40 hours?',
        'At 8 hours per working day, 40 hours equals exactly 5 working days. At 7.5 hours per day, 40 hours equals 5 working days and 2 hours 30 minutes.',
      ],
      [
        'How many hours are in a week?',
        'There are 168 hours in a standard 7-day week because 7 × 24 = 168.',
      ],
    ],
    sources: [
      [
        'NIST · SI Units – Time',
        'https://www.nist.gov/pml/owm/si-units-time',
      ],
      [
        'NIST · Special Publication 811: Guide for the Use of the SI',
        'https://www.nist.gov/pml/special-publication-811',
      ],
      [
        'GOV.UK · When do the clocks change',
        'https://www.gov.uk/when-do-the-clocks-change',
      ],
    ],
  },
};
