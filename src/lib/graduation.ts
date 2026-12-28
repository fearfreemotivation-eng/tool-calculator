import { days, today } from './calendar';
import { addMonths, longDate, plural } from './civil';
import type { Answer, ToolForm, Values } from './toolForm';

export const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const monthOptions = Object.fromEntries(
  monthNames.map((name, idx) => [String(idx + 1), name]),
);

export const graduationPresets = [1, 2, 3, 4, 5, 6];

export const defaultCourseStart = { month: '9', year: '2024', endMonth: '6', years: '3' };

const monthIndex = (y: number, m: number) => y * 12 + (m - 1);
const fromMonthIndex = (idx: number) => ({
  year: Math.floor(idx / 12),
  month: (idx % 12) + 1,
});
export const formatMonthYear = (y: number, m: number) =>
  `${monthNames[m - 1]} ${y}`;

function parseWhole(raw: string, label: string, min = 0, max = 120): number {
  const s = raw.trim();
  if (!s) return 0;
  if (!/^\d+$/.test(s)) throw Error(`Enter a whole number for ${label}.`);
  const n = Number(s);
  if (!Number.isSafeInteger(n) || n < min || n > max)
    throw Error(`Enter ${label} between ${min} and ${max}.`);
  return n;
}

export type GraduationOptions = {
  placementMonths?: number;
  foundationMonths?: number;
  breakMonths?: number;
  exactStart?: string; // ISO YYYY-MM-DD when exact-date mode active
};

export function parseExactIso(raw: string): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw.trim());
  if (!m) throw Error('Use DD/MM/YYYY format for the exact start date.');
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  days(iso, iso); // validates calendar date
  return iso;
}

export function computeGraduation(
  v: Values,
  nowMs = Date.now(),
  opts: GraduationOptions = {},
) {
  const mode = v.mode === 'calendar' ? 'calendar' : 'academic';
  const startMonth = parseWhole(v.startMonth || '9', 'start month', 1, 12);
  const startYear = parseWhole(v.amount || '', 'start year', 1950, 2100);
  if (!startYear) throw Error('Enter a four-digit start year (1950–2100).');

  const years = parseWhole(v.years || '0', 'course years', 0, 15);
  const extraMonths = parseWhole(v.extraMonths || '0', 'additional months', 0, 120);
  const endMonth = parseWhole(v.endMonth || '6', 'completion month', 1, 12);

  const placementMonths = opts.placementMonths ?? 0;
  const foundationMonths = opts.foundationMonths ?? 0;
  const breakMonths = opts.breakMonths ?? 0;
  const adjustMonths = placementMonths + foundationMonths + breakMonths;

  const baseMonths = years * 12 + extraMonths;
  if (baseMonths + adjustMonths <= 0)
    throw Error('Enter a course duration above zero.');

  const totalMonths = baseMonths + adjustMonths;
  const useExact = !!opts.exactStart && mode === 'calendar';

  let exactStartIso = '';
  let exactEndIso = '';
  let effStartY = startYear;
  let effStartM = startMonth;

  if (useExact && opts.exactStart) {
    exactStartIso = opts.exactStart;
    const [ey, em, ed] = exactStartIso.split('-').map(Number);
    effStartY = ey;
    effStartM = em;
    exactEndIso = addMonths(ey, em, ed, totalMonths);
  }

  const startIdx = monthIndex(effStartY, effStartM);
  let endIdx: number;
  let academicYearsSpan = 0;

  if (mode === 'academic' && !useExact) {
    // Academic-year estimate:
    // If completion month comes after start month in the same calendar year (e.g. Jan -> Jun),
    // the first academic year ends in startYear; if it wraps (e.g. Sep -> Jun), it ends in startYear + 1.
    const wraps = endMonth <= effStartM;
    const fullAcYears = Math.floor(totalMonths / 12);
    const remM = totalMonths % 12;
    if (fullAcYears > 0) {
      const firstEndYear = wraps ? effStartY + 1 : effStartY;
      const finalAcEndYear = firstEndYear + (fullAcYears - 1);
      endIdx = monthIndex(finalAcEndYear, endMonth) + remM;
      academicYearsSpan = fullAcYears;
    } else {
      endIdx = startIdx + totalMonths;
    }
  } else {
    endIdx = startIdx + totalMonths;
  }

  const endMY = fromMonthIndex(endIdx);
  const startLabel = useExact ? longDate(exactStartIso) : formatMonthYear(effStartY, effStartM);
  const endLabel = useExact ? longDate(exactEndIso) : formatMonthYear(endMY.year, endMY.month);

  // Elapsed progress & remaining time from current Europe/London date
  const todayIso = today(nowMs);
  const [nowY, nowM] = todayIso.split('-').map(Number);
  const nowIdx = monthIndex(nowY, nowM);

  let status: 'not-started' | 'in-progress' | 'reached' | 'passed';
  let progressPct = 0;
  let remainingText = '';

  if (useExact) {
    const spanDays = Math.max(1, days(exactStartIso, exactEndIso));
    const elapsedDays = days(exactStartIso, todayIso);
    const remDays = days(todayIso, exactEndIso);
    if (elapsedDays < 0) {
      status = 'not-started';
      progressPct = 0;
      remainingText = `Starts in ${plural(Math.abs(elapsedDays), 'day')} (${plural(spanDays, 'day')} total course)`;
    } else if (remDays > 0) {
      status = 'in-progress';
      progressPct = Math.min(100, Math.max(0, (elapsedDays / spanDays) * 100));
      remainingText = `${plural(remDays, 'day')} remaining`;
    } else if (remDays === 0) {
      status = 'reached';
      progressPct = 100;
      remainingText = 'Expected completion date reached today';
    } else {
      status = 'passed';
      progressPct = 100;
      remainingText = `Estimated completion passed (${plural(Math.abs(remDays), 'day')} ago)`;
    }
  } else {
    const spanMonths = Math.max(1, endIdx - startIdx);
    const elapsedMonths = nowIdx - startIdx;
    const remMonths = endIdx - nowIdx;
    const ym = (m: number) => {
      const y = Math.floor(m / 12);
      const mo = m % 12;
      const parts: string[] = [];
      if (y > 0) parts.push(plural(y, 'year'));
      if (mo > 0) parts.push(plural(mo, 'month'));
      return parts.length ? parts.join(' and ') : '0 months';
    };
    if (elapsedMonths < 0) {
      status = 'not-started';
      progressPct = 0;
      remainingText = `Course starts in ${ym(Math.abs(elapsedMonths))}`;
    } else if (remMonths > 0) {
      status = 'in-progress';
      progressPct = Math.min(100, Math.max(0, (elapsedMonths / spanMonths) * 100));
      remainingText = `${ym(remMonths)} remaining`;
    } else if (remMonths === 0) {
      status = 'reached';
      progressPct = 100;
      remainingText = 'Expected completion month reached';
    } else {
      status = 'passed';
      progressPct = 100;
      remainingText = `Estimated completion passed (${ym(Math.abs(remMonths))} ago)`;
    }
  }

  // Timeline rows
  const timeline: { label: string; range: string }[] = [];
  if (mode === 'academic' && !useExact && academicYearsSpan > 0) {
    const wraps = endMonth <= effStartM;
    for (let i = 0; i < academicYearsSpan; i++) {
      const yStart = effStartY + i;
      const yEnd = wraps ? yStart + 1 : yStart;
      timeline.push({
        label: `Year ${i + 1}`,
        range: `${formatMonthYear(yStart, effStartM)} – ${formatMonthYear(yEnd, endMonth)}`,
      });
    }
    const remM = totalMonths % 12;
    if (remM > 0) {
      const afterStart = fromMonthIndex(endIdx - remM);
      timeline.push({
        label: `+${plural(remM, 'month')}`,
        range: `${formatMonthYear(afterStart.year, afterStart.month)} – ${endLabel}`,
      });
    }
  } else {
    const fullY = Math.floor(totalMonths / 12);
    for (let i = 0; i < fullY; i++) {
      const ms = fromMonthIndex(startIdx + i * 12);
      const me = fromMonthIndex(startIdx + (i + 1) * 12);
      timeline.push({
        label: `Year ${i + 1}`,
        range: `${formatMonthYear(ms.year, ms.month)} – ${formatMonthYear(me.year, me.month)}`,
      });
    }
    const remM = totalMonths % 12;
    if (remM > 0) {
      const ms = fromMonthIndex(startIdx + fullY * 12);
      timeline.push({
        label: `+${plural(remM, 'month')}`,
        range: `${formatMonthYear(ms.year, ms.month)} – ${endLabel}`,
      });
    }
  }

  // Human duration summary
  const totY = Math.floor(totalMonths / 12);
  const totM = totalMonths % 12;
  const durationParts: string[] = [];
  if (totY > 0) durationParts.push(`${totY}-year`);
  if (totM > 0) durationParts.push(`${totM}-month`);
  const courseBadge =
    totY > 0 && totM > 0
      ? `${plural(totY, 'year')} ${plural(totM, 'month')} course`
      : totY > 0
        ? `${totY}-year course`
        : `${plural(totM, 'month')} course`;

  return {
    mode,
    startMonth: effStartM,
    startYear: effStartY,
    endMonth,
    endYear: endMY.year,
    endMonthNum: endMY.month,
    baseMonths,
    adjustMonths,
    totalMonths,
    years,
    extraMonths,
    placementMonths,
    foundationMonths,
    breakMonths,
    startLabel,
    endLabel,
    exactStartIso,
    exactEndIso,
    useExact,
    status,
    progressPct,
    remainingText,
    timeline,
    courseBadge,
    durationShort: durationParts.join(' '),
  };
}

export function graduationSteps(
  v: Values,
  nowMs = Date.now(),
  opts: GraduationOptions = {},
) {
  const g = computeGraduation(v, nowMs, opts);
  const lines: string[] = [`You started your course in ${g.startLabel}.`];
  if (g.adjustMonths > 0) {
    lines.push(
      `With your entered duration plus ${plural(g.adjustMonths, 'adjustment month')}, the total length is ${plural(g.totalMonths, 'month')}.`,
    );
  } else {
    const ty = Math.floor(g.totalMonths / 12);
    const tm = g.totalMonths % 12;
    const natural =
      ty > 0 && tm > 0
        ? `${plural(ty, 'year')} and ${plural(tm, 'month')}`
        : ty > 0
          ? plural(ty, 'year')
          : plural(tm, 'month');
    lines.push(`Your course lasts ${natural}.`);
  }
  for (const row of g.timeline) {
    lines.push(`${row.label}: ${row.range}`);
  }
  return {
    lines,
    conclusion: `Your estimated course completion is ${g.endLabel}.`,
  };
}

export function graduationTableRows(v: Values) {
  const mode = v.mode === 'calendar' ? 'calendar' : 'academic';
  const startMonth = parseWhole(v.startMonth || '9', 'start month', 1, 12);
  const startYear = parseWhole(v.amount || '2024', 'start year', 1950, 2100);
  const endMonth = parseWhole(v.endMonth || '6', 'completion month', 1, 12);
  return graduationPresets.map((yrs) => {
    const g = computeGraduation(
      {
        mode,
        startMonth: String(startMonth),
        amount: String(startYear),
        years: String(yrs),
        extraMonths: '0',
        endMonth: String(endMonth),
      },
      Date.now(),
    );
    return [plural(yrs, 'year'), g.endLabel];
  });
}

export const graduation: ToolForm = {
  rows: [
    [
      {
        id: 'mode',
        label: 'Calculation method',
        kind: 'tabs',
        value: 'academic',
        options: {
          academic: 'Academic year',
          calendar: 'Calendar duration',
        },
      },
    ],
    [
      {
        id: 'startMonth',
        label: 'Start month',
        value: defaultCourseStart.month,
        options: monthOptions,
      },
      {
        id: 'amount',
        label: 'Start year',
        value: defaultCourseStart.year,
        kind: 'numeric',
      },
    ],
    [
      {
        id: 'years',
        label: 'Course years',
        value: defaultCourseStart.years,
        kind: 'numeric',
      },
      {
        id: 'extraMonths',
        label: 'Additional months',
        value: '0',
        kind: 'numeric',
      },
      {
        id: 'endMonth',
        label: 'Completion month',
        value: defaultCourseStart.endMonth,
        options: monthOptions,
        when: { mode: 'academic' },
      },
    ],
  ],
  presets: Object.fromEntries(graduationPresets.map((y) => [`${y} yr${y === 1 ? '' : 's'}`, String(y)])),
  helper: 'The default June completion month is an editable example — adjust it to match your course.',
  calculate(v, now): Answer {
    const g = computeGraduation(v, now);
    return {
      main: g.endLabel,
      copy: `${g.endLabel} (${g.courseBadge} starting ${g.startLabel})`,
      detail: `${g.courseBadge} · ${g.remainingText}`,
      key: g.extraMonths === 0 && g.adjustMonths === 0 ? plural(g.years, 'year') : undefined,
    };
  },
  table: {
    headers: ['Course duration', 'Expected completion'],
    rows: graduationTableRows({
      mode: 'academic',
      startMonth: defaultCourseStart.month,
      amount: defaultCourseStart.year,
      years: defaultCourseStart.years,
      extraMonths: '0',
      endMonth: defaultCourseStart.endMonth,
    }),
  },
  guide: {
    formula: 'Expected completion = Course start + Course duration',
    sections: [
      ['How to calculate your graduation date', ''],
      [
        'Expected graduation year by course length',
        'Calculated dynamically from your selected start month, start year and method above. Examples are estimates only.',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How do I work out what year I will graduate?',
        'Start with the year your course begins and add your full programme length. In academic-year mode, pick the month your final teaching or assessment period ends (for example, June) to see your expected completion month and year.',
      ],
      [
        'When will I graduate from a three-year course?',
        'A three-year course starting in September 2024 is estimated to finish around June 2027 if the final academic year ends in June, or September 2027 using a strict 3-year calendar duration.',
      ],
      [
        'Does a placement year change my graduation date?',
        'Yes. A sandwich or placement year typically adds time to your course if it was not already included in your programme length. Use “Adjust your course duration” above to include it without double counting.',
      ],
      [
        'Can I calculate my graduation date for a part-time course?',
        'Yes. Enter the total expected duration of your part-time programme in years and additional months. Because part-time schedules vary widely, check your university’s official end date.',
      ],
      [
        'Is my graduation ceremony held when my course ends?',
        'Not usually. Most UK universities hold graduation ceremonies weeks or months after your final exams and results are formally approved. Always confirm exact ceremony dates with your institution.',
      ],
      [
        'Can I calculate my graduation date if I only know my starting month and year?',
        'Yes. The default calculator works from month and year alone and shows remaining time in years and months without inventing a day of the month.',
      ],
    ],
    sources: [
      [
        'UCAS · Undergraduate study options',
        'https://www.ucas.com/undergraduate/what-and-where-study',
      ],
      [
        'GOV.UK · When do the clocks change',
        'https://www.gov.uk/when-do-the-clocks-change',
      ],
    ],
  },
};
