import { exact, type Exact } from './exact';
import type { ToolForm } from './toolForm';

const pad = (n: bigint) => String(n).padStart(2, '0');

export const examRatePresets = [10, 20, 25, 50, 100];
export const examDurationPresets: [label: string, hours: string, mins: string][] = [
  ['30 min', '0', '30'],
  ['45 min', '0', '45'],
  ['1 hr', '1', '0'],
  ['1 hr 30 min', '1', '30'],
  ['2 hrs', '2', '0'],
  ['3 hrs', '3', '0'],
];
export const examChartDurations = Array.from({ length: 16 }, (_, i) => (i + 1) * 15); // 15..240 min

export function naturalDuration(seconds: Exact): string {
  const whole = seconds.floor();
  const fracStr = seconds.minus(whole).full(false).slice(1); // '' or '.5'
  const hrs = whole / 3600n;
  const mins = (whole / 60n) % 60n;
  const secs = whole % 60n;
  const parts: string[] = [];
  if (hrs > 0n) parts.push(`${hrs} ${hrs === 1n ? 'hr' : 'hrs'}`);
  if (mins > 0n) parts.push(`${mins} min`);
  if (secs > 0n || fracStr) parts.push(`${secs}${fracStr} sec`);
  return parts.length ? parts.join(' ') : '0 min';
}

export function longDuration(seconds: Exact): string {
  const whole = seconds.floor();
  const fracStr = seconds.minus(whole).full(false).slice(1);
  const hrs = whole / 3600n;
  const mins = (whole / 60n) % 60n;
  const secs = whole % 60n;
  const parts: string[] = [];
  if (hrs > 0n) parts.push(`${hrs} ${hrs === 1n ? 'hour' : 'hours'}`);
  if (mins > 0n) parts.push(`${mins} ${mins === 1n ? 'minute' : 'minutes'}`);
  if (secs > 0n || fracStr) parts.push(`${secs}${fracStr} ${secs === 1n && !fracStr ? 'second' : 'seconds'}`);
  if (!parts.length) return '0 minutes';
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts[0]}, ${parts[1]} and ${parts[2]}`;
}

export function clockTime(seconds: Exact): string {
  const whole = seconds.floor();
  const fracStr = seconds.minus(whole).full(false).slice(1);
  const hours = whole / 3600n;
  const days = whole / 86400n;
  const secs = whole % 60n;
  const suffix = !days ? '' : days === 1n ? ' next day' : ` (+${days} days)`;
  const base = `${pad(hours % 24n)}:${pad((whole / 60n) % 60n)}`;
  if (secs > 0n || fracStr) return `${base}:${pad(secs)}${fracStr}${suffix}`;
  return `${base}${suffix}`;
}

function durationColon(seconds: Exact, clock = false) {
  const whole = seconds.floor();
  const fraction = seconds.minus(whole).full(false).slice(1);
  const hours = whole / 3600n;
  const days = whole / 86400n;
  const suffix = !clock || !days ? '' : days === 1n ? ' next day' : ` (+${days} days)`;
  return `${pad(clock ? hours % 24n : hours)}:${pad((whole / 60n) % 60n)}:${pad(whole % 60n)}${fraction}${suffix}`;
}

export function timing(hoursRaw: string, minutesRaw: string, rateRaw: string, start = '') {
  const hTrim = hoursRaw.trim();
  const mTrim = minutesRaw.trim();
  if (!hTrim && !mTrim) throw Error('Enter your exam length in hours or minutes.');
  const hStr = hTrim || '0';
  const mStr = mTrim || '0';
  if (!/^\d+$/.test(hStr) || !/^\d+$/.test(mStr))
    throw Error('Enter whole hours and minutes of zero or more.');
  const paperSec = exact(hStr).times(3600).plus(exact(mStr).times(60));
  if (!paperSec.n) throw Error('Enter a paper length above zero.');
  const rateEx = exact(rateRaw);
  const extraSec = paperSec.times(rateEx).over(100);
  const totalSec = paperSec.plus(extraSec);
  let finish = '';
  let finishCompact = '';
  if (start.trim()) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(start.trim()))
      throw Error('Enter a start time from 00:00 to 23:59.');
    const [h, m] = start.trim().split(':');
    const endSec = totalSec.plus(exact(h).times(3600)).plus(exact(m).times(60));
    finish = durationColon(endSec, true);
    finishCompact = clockTime(endSec);
  }
  return {
    paperSec,
    extraSec,
    totalSec,
    rateEx,
    paper: durationColon(paperSec).slice(0, -3),
    paperNatural: naturalDuration(paperSec),
    paperLong: longDuration(paperSec),
    paperMinutes: paperSec.over(60).full(),
    extra: durationColon(extraSec),
    extraNatural: naturalDuration(extraSec),
    extraLong: longDuration(extraSec),
    total: durationColon(totalSec),
    totalNatural: naturalDuration(totalSec),
    totalLong: longDuration(totalSec),
    finish,
    finishCompact,
    extraMinutes: extraSec.over(60).full(),
    totalMinutes: totalSec.over(60).full(),
  };
}

export function examComparisonRows(hoursRaw: string, minutesRaw: string, selectedRate: string, start = '') {
  const std = [0, 10, 20, 25, 50, 100];
  const selEx = exact(selectedRate);
  const selKey = selEx.full(false);
  const rates: { num: number; raw: string; label: string; isSelected: boolean }[] = std.map((n) => ({
    num: n,
    raw: String(n),
    label: n === 0 ? 'Standard' : `${n}%`,
    isSelected: selKey === String(n),
  }));
  if (!rates.some((r) => r.isSelected)) {
    const numVal = Number(selEx.n) / Number(selEx.d);
    rates.push({ num: numVal, raw: selKey, label: `${selEx.full()}%`, isSelected: true });
    rates.sort((a, b) => a.num - b.num);
  }
  return rates.map((r) => {
    const t = timing(hoursRaw, minutesRaw, r.raw, start);
    return {
      label: r.label,
      added: t.extraNatural,
      end: start.trim() ? t.finishCompact : t.totalNatural,
      isSelected: r.isSelected,
    };
  });
}

export function examChartRows(rateRaw = '25') {
  return examChartDurations.map((mins) => {
    const t = timing('0', String(mins), rateRaw);
    return [t.paperNatural, t.extraNatural, t.totalNatural];
  });
}

export function examCalculationSteps(hoursRaw: string, minutesRaw: string, rateRaw: string, start = '') {
  const t = timing(hoursRaw, minutesRaw, rateRaw, start);
  const hVal = Number(hoursRaw.trim() || '0');
  const mVal = Number(minutesRaw.trim() || '0');
  const is25 = t.rateEx.full(false) === '25';
  const step1Eq = hVal > 0 && mVal > 0
    ? `${hVal * 60} + ${mVal} = ${t.paperMinutes} minutes`
    : `${t.paperMinutes} minutes`;
  const step2Note = is25
    ? '25% means you get an extra quarter of your original exam time.'
    : `Multiply by ${t.rateEx.full()} and divide by 100.`;
  const step2Eq = is25
    ? `${t.paperMinutes} ÷ 4 = ${t.extraLong}`
    : `${t.paperMinutes} × ${t.rateEx.full()} ÷ 100 = ${t.extraLong}`;
  return {
    step1Note: `Your exam lasts ${t.paperLong}.`,
    step1Eq,
    step2Title: `Step 2 — Calculate your ${t.rateEx.full()}% extra time`,
    step2Note,
    step2Eq,
    step3Eq: `${t.paperLong} + ${t.extraLong} = ${t.totalLong}`,
    finishLine: start.trim()
      ? `If your exam starts at ${start.trim()}, you’ll finish at ${t.finishCompact}, excluding any separate breaks.`
      : '',
  };
}

export const exam: ToolForm = {
  rows: [
    [
      { id: 'amount', label: 'Hours', value: '1', kind: 'numeric' },
      { id: 'minutes', label: 'Minutes', value: '30', kind: 'numeric' },
    ],
    [
      { id: 'rate', label: 'Extra time (%)', value: '25' },
      { id: 'start', label: 'Start time (optional)', kind: 'time', value: '09:00' },
    ],
  ],
  helper: 'Enter the exam length before extra time is added.',
  presets: Object.fromEntries(examRatePresets.map((n) => [`${n}%`, String(n)])),
  calculate({ amount, minutes, rate, start }) {
    const t = timing(amount, minutes, rate, start);
    const copyParts = [
      `Extra time · ${t.extraNatural}`,
      `Total exam time · ${t.totalNatural}`,
      ...(start.trim() ? [`Finish time · ${t.finishCompact}`] : []),
    ];
    return {
      main: t.extraNatural,
      detail: `Total exam time · ${t.totalNatural}${start.trim() ? `\nFinish time · ${t.finishCompact}` : ''}`,
      copy: copyParts.join('\n'),
      key: t.paperNatural,
    };
  },
  table: {
    headers: ['Exam length', 'Extra time', 'Total exam time'],
    rows: examChartRows('25'),
  },
  guide: {
    formula: 'Extra time = Original exam length × Percentage ÷ 100',
    sections: [
      ['How to calculate extra time for exams', ''],
      [
        'Extra time conversion chart (25%)',
        'Updates automatically when you change the extra time percentage above.',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How do I calculate extra time in an exam?',
        'Multiply the original exam length by your approved percentage and divide by 100. Add that extra time to the original duration once. Confirm your allowance with your exam centre.',
      ],
      [
        'How much is 25% extra time on a 90-minute exam?',
        '25% extra time adds 22 min 30 sec to a 90-minute exam, giving a total exam time of 1 hr 52 min 30 sec (112.5 minutes).',
      ],
      [
        'What time will my exam finish?',
        'Add the total exam time to your start time. A 90-minute exam starting at 09:00 with 25% extra time finishes at 10:52:30, excluding any separate rest breaks.',
      ],
      [
        'Do rest breaks count as extra time in an exam?',
        'No. Supervised rest breaks pause the clock separately from writing time. They can move your finish time without increasing the total minutes you spend writing.',
      ],
      [
        'Do I round extra exam time up to the next minute?',
        'Keep the exact seconds until you check your exam centre’s rounding rules. This calculator preserves seconds so you do not accidentally round 22 min 30 sec up to 23 min.',
      ],
      [
        'How much is 25% extra time per hour?',
        '25% extra time gives you 15 additional minutes for every hour of your exam. A one-hour exam becomes 1 hour and 15 minutes, while a two-hour exam becomes 2 hours and 30 minutes.',
      ],
    ],
    sources: [
      [
        'JCQ · Access arrangements and reasonable adjustments',
        'https://www.jcq.org.uk/exams-office/access-arrangements-and-special-consideration/',
      ],
      [
        'JCQ · Supplementary guidance for access arrangements',
        'https://www.jcq.org.uk/knowledge-hub/supplementary-guidance-aara/',
      ],
    ],
  },
};
