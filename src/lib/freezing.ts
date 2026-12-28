import { parse, fmt } from './convert';
import { positive } from './measure';
import type { ToolForm, Values } from './toolForm';

export const specificHeat = 4180;
export const latentHeat = 334000;
export const freezingVolumes = [10, 15, 20, 30, 50, 100, 200];
export const freezingPresets = [10, 15, 20, 30, 50, 100];

export function freeze(ml: number, start: number, freezer: number, k: number) {
  if (ml <= 0 || k <= 0 || start < 0 || freezer >= 0 || freezer <= -273.15)
    throw Error(
      'Use positive volume and K, a water temperature of at least 0 °C and a freezer between −273.15 and 0 °C.',
    );
  const kg = ml / 1000;
  const cooling = (kg * specificHeat * Math.log1p(start / -freezer)) / k;
  const freezingSec = (kg * latentHeat) / (k * -freezer);
  const total = cooling + freezingSec;
  if (!Number.isFinite(total) || total <= 0)
    throw Error('Check the volume, temperatures and heat transfer rate.');
  return { cooling, freezing: freezingSec, total };
}

export function calibrate(
  ml: number,
  start: number,
  freezer: number,
  minutes: number,
) {
  if (minutes <= 0) throw Error('Enter the measured minutes above zero.');
  return freeze(ml, start, freezer, 1).total / (minutes * 60);
}

export function formatFreezingDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0 sec';
  if (seconds < 60) {
    const s = Math.max(1, Math.round(seconds));
    return `${s} sec`;
  }
  const totalMin = Math.round(seconds / 60);
  if (totalMin < 60) return `${totalMin} min`;
  const days = Math.floor(totalMin / 1440);
  const hours = Math.floor((totalMin % 1440) / 60);
  const mins = totalMin % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} ${days === 1 ? 'day' : 'days'}`);
  if (hours > 0) parts.push(`${hours} hr`);
  if (mins > 0) parts.push(`${mins} min`);
  return parts.join(' ');
}

export function readFreezing(v: Values) {
  const ml = positive(v.amount);
  const rawStart = parse(v.start);
  const start = v.startUnit === 'F' ? (rawStart - 32) / 1.8 : rawStart;
  const freezer = parse(v.freezer);
  const count = positive(v.count);
  if (!Number.isSafeInteger(count))
    throw Error('Enter a whole number of ice cubes.');
  const calibrated = v.mode === 'timing';
  const k = calibrated
    ? calibrate(ml, start, freezer, positive(v.observed))
    : positive(v.k);
  const f = freeze(ml, start, freezer, k);
  return { ml, rawStart, start, freezer, count, calibrated, k, ...f };
}

export function readyTime(startHHMM: string, totalSeconds: number, refNow = new Date()) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(startHHMM.trim());
  if (!match) throw Error('Enter a start time from 00:00 to 23:59.');
  const startDate = new Date(
    refNow.getFullYear(),
    refNow.getMonth(),
    refNow.getDate(),
    Number(match[1]),
    Number(match[2]),
    0,
    0,
  );
  const readyDate = new Date(startDate.getTime() + Math.round(totalSeconds * 1000));
  const timeFmt = new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const dateFmt = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  const dayStart = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()).getTime();
  const dayReady = new Date(readyDate.getFullYear(), readyDate.getMonth(), readyDate.getDate()).getTime();
  const dayDiff = Math.round((dayReady - dayStart) / 86_400_000);
  const daySuffix =
    dayDiff === 0 ? '' : dayDiff === 1 ? ' (Tomorrow)' : ` (${dateFmt.format(readyDate)})`;
  return {
    startText: timeFmt.format(startDate).toLowerCase(),
    readyText: timeFmt.format(readyDate).toLowerCase() + daySuffix,
    ready24: `${String(readyDate.getHours()).padStart(2, '0')}:${String(readyDate.getMinutes()).padStart(2, '0')}${daySuffix}`,
    dayDiff,
  };
}

export function freezingChart(start = 20, freezer = -18, k = 0.1) {
  return freezingVolumes.map((ml) => [
    `${ml} ml`,
    formatFreezingDuration(freeze(ml, start, freezer, k).total),
  ]);
}

const minutes = (ml: number, k = 0.1, start = 20) =>
  Math.round(freeze(ml, start, -18, k).total / 60);

export const freezing: ToolForm = {
  rows: [
    [
      { id: 'amount', label: 'Water per ice cube (ml)', value: '20' },
      { id: 'count', label: 'Number of ice cubes', kind: 'numeric', value: '1' },
    ],
    [
      { id: 'start', label: 'Water temperature', value: '20' },
      {
        id: 'startUnit',
        label: 'Unit',
        value: 'C',
        options: { C: '°C', F: '°F' },
      },
      { id: 'freezer', label: 'Freezer temperature (°C)', value: '-18' },
    ],
    [
      {
        id: 'mode',
        label: 'Estimate from',
        value: 'k',
        options: { k: 'Heat transfer rate (W/K)', timing: 'Tray timing' },
      },
      { id: 'k', label: 'Heat transfer rate (W/K)', value: '0.10', when: { mode: 'k' } },
      {
        id: 'observed',
        label: 'Observed freezing time (min)',
        value: '',
        when: { mode: 'timing' },
      },
    ],
  ],
  presets: Object.fromEntries(freezingPresets.map((n) => [`${n} ml`, String(n)])),
  helper: 'Plain water only. Identical ice cubes are assumed to freeze simultaneously.',
  calculate(v) {
    const s = readFreezing(v);
    const time = formatFreezingDuration(s.total);
    const note = s.calibrated
      ? `Calibrated heat transfer rate: ${fmt(s.k, 5)} W/K (from your tray timing).`
      : 'This estimate uses an assumed heat transfer rate (0.10 W/K). Your tray, freezer and airflow can affect the actual freezing time.';
    return {
      main: time,
      copy: `${time} · ${s.calibrated ? `Calibrated K ${fmt(s.k, 5)} W/K` : 'Assumed K 0.10 W/K'}`,
      detail: note,
      key: `${fmt(s.ml, 4)} ml`,
    };
  },
  table: {
    headers: ['Water per ice cube', 'Estimated freezing time'],
    rows: freezingChart(20, -18, 0.1),
  },
  guide: {
    formula:
      'Cooling (s) = m × 4,180 × ln((T − F) ÷ (−F)) ÷ K. Freezing (s) = m × 334,000 ÷ (K × (−F)).',
    sections: [
      ['How long does it take for water to freeze?', ''],
      [
        'Water freezing time chart',
        'Illustrative model estimates for plain water using the selected temperatures and heat transfer rate. Applying the same rate to different volumes does not account for changes in tray shape.',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How long does it take for water to freeze?',
        `In a standard household freezer, ice cube trays usually take around 3 to 4 hours. The calculator’s illustrative 20 ml model at 20 °C and −18 °C (K = 0.10 W/K) gives about ${minutes(20)} minutes, or 1 hr 12 min.`,
      ],
      [
        'What temperature does water freeze at?',
        'Pure water normally starts to freeze at 0 °C (32 °F). It still has to lose latent heat as it turns into ice, so the cube can look solid outside before the centre freezes.',
      ],
      [
        'Does a full ice cube tray take longer to freeze?',
        'The calculator assumes identical ice cubes freeze at the same rate. Enter the volume of one cube and the total number of cubes. In practice, freezer load and airflow can extend freezing time.',
      ],
      [
        'Why do some ice cube trays freeze faster than others?',
        'Shallow moulds expose more surface area to cold air than deep ones. You can time one cube until solid and enter it under Advanced settings → Tray timing to calibrate your tray’s heat transfer rate.',
      ],
      [
        'Can I use this calculator for drinks other than water?',
        'No — it is designed for plain water only. Sugar, alcohol and dissolved ingredients lower the freezing point. The model needs positive volume and K, water at or above 0 °C and a freezer between −273.15 °C and 0 °C.',
      ],
      [
        'Does cold water freeze faster than hot water?',
        'Usually starting with colder water reaches freezing sooner, though under certain conditions hot water can freeze faster (the Mpemba effect) due to evaporation, convection and dissolved gases. Tray design and freezer airflow make results vary.',
      ],
      [
        'How long does it take to freeze water in a freezer at −18°C?',
        'In a typical household freezer set to −18 °C, standard ice cubes usually take 3 to 4 hours. Smaller cubes and chilled water freeze faster, while deeper moulds or packed freezers take longer.',
      ],
    ],
    sources: [
      [
        'Haier · Ice-making & fast-freeze guide',
        'https://www.haierindia.com/blog/turbo-icing-fast-freeze-technology/',
      ],
      [
        'FAO/INFOODS · Water density',
        'https://www.fao.org/4/ap815e/ap815e.pdf#page=9',
      ],
      [
        'Ice storage study · Thermal capacity and latent heat, table 2',
        'https://pmc.ncbi.nlm.nih.gov/articles/PMC11891728/pdf/#page=6',
      ],
      [
        'NIST · Temperature scales',
        'https://www.nist.gov/pml/owm/si-units-temperature',
      ],
    ],
  },
};
