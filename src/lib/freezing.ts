import { parse, fmt } from './convert';
import { positive } from './measure';
import type { ToolForm } from './toolForm';
const heat = 4180,
  fusion = 334000;
export function freeze(ml: number, start: number, freezer: number, k: number) {
  if (ml <= 0 || k <= 0 || start < 0 || freezer >= 0 || freezer <= -273.15)
    throw Error(
      'Use positive volume and K, a start of at least 0 °C and a freezer between −273.15 and 0 °C.',
    );
  const kg = ml / 1000;
  const cooling = (kg * heat * Math.log1p(start / -freezer)) / k;
  const freezing = (kg * fusion) / (k * -freezer);
  const total = cooling + freezing;
  if (!Number.isFinite(total) || total <= 0)
    throw Error('Check the volume, temperatures and conductance.');
  return { cooling, freezing, total };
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
const minutes = (ml: number, k = 0.1, start = 20) =>
  Math.round(freeze(ml, start, -18, k).total / 60);
export const freezing: ToolForm = {
  rows: [
    [
      { id: 'amount', label: 'ml per cavity', value: '20' },
      { id: 'count', label: 'Cavities', kind: 'numeric', value: '1' },
    ],
    [
      { id: 'start', label: 'Start', value: '20' },
      {
        id: 'startUnit',
        label: 'Unit',
        value: 'C',
        options: { C: '°C', F: '°F' },
      },
      { id: 'freezer', label: 'Freezer (°C)', value: '-18' },
    ],
    [
      {
        id: 'mode',
        label: 'Estimate from',
        value: 'k',
        options: { k: 'K (W/K)', timing: 'Tray timing' },
      },
      { id: 'k', label: 'K (W/K)', value: '0.10', when: { mode: 'k' } },
      {
        id: 'observed',
        label: 'Time (min)',
        value: '',
        when: { mode: 'timing' },
      },
    ],
  ],
  helper: 'Use plain water and K for one cavity.',
  calculate(v) {
    const ml = positive(v.amount),
      raw = parse(v.start),
      start = v.startUnit === 'F' ? (raw - 32) / 1.8 : raw;
    const freezer = parse(v.freezer),
      count = positive(v.count);
    if (!Number.isSafeInteger(count))
      throw Error('Enter a whole number of cavities.');
    const calibrated = v.mode === 'timing';
    const k = calibrated
      ? calibrate(ml, start, freezer, positive(v.observed))
      : positive(v.k);
    const f = freeze(ml, start, freezer, k);
    const time = fmt(f.total / 60, 0) + ' min';
    const label = calibrated
      ? 'Calibrated K · ' + fmt(k, 5) + ' W/K'
      : 'Illustrative only';
    return {
      main: time,
      copy: time + ' · ' + label,
      detail:
        label +
        '\nCooling to 0 °C · ' +
        fmt(f.cooling / 60, 1) +
        ' min\nFreezing solid · ' +
        fmt(f.freezing / 60, 1) +
        ' min\nTotal water · ' +
        fmt(ml * count, 3) +
        ' ml',
      key:
        !calibrated && start === 20 && freezer === -18 && [0.1, 0.2].includes(k)
          ? String(ml)
          : undefined,
    };
  },
  table: {
    headers: ['ml per cavity', 'K = 0.20 (min)', 'K = 0.10 (min)'],
    rows: [20, 50, 100, 200].map((ml) => [
      String(ml),
      String(minutes(ml, 0.2)),
      String(minutes(ml)),
    ]),
  },
  guide: {
    formula:
      'Cooling (s) = m × 4,180 × ln((T − F) ÷ (−F)) ÷ K. Freezing (s) = m × 334,000 ÷ (K × (−F)).',
    sections: [
      [
        'From liquid water to solid ice',
        'For one cavity, estimate mass m in kg by dividing ml by 1,000. T is the starting temperature and F is the freezer temperature, both in °C. K measures heat transfer in watts per kelvin. Add the two times and divide by 60 for minutes.',
      ],
      [
        'Water at 20 °C in a −18 °C freezer',
        'These are model values in minutes for two example conductances in W/K. They are not measurements.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A small ice cube',
            'At K = 0.10 W/K, 20 ml takes about ' + minutes(20) + ' minutes.',
          ],
          [
            'A larger cavity',
            'With the same K and temperatures, 100 ml takes about ' +
              minutes(100) +
              ' minutes.',
          ],
          [
            'Starting with cold water',
            'At the same K and freezer setting, 100 ml starting at 5 °C takes about ' +
              minutes(100, 0.1, 5) +
              ' minutes.',
          ],
        ],
      },
      {
        heading: 'Calibrating with a tray timing',
        paragraphs: [
          'Time a cavity from filling until solid. Enter those temperatures and that volume, then choose Tray timing. The model divides its seconds at K = 1 by your observed seconds. Copy the resulting K into the K field to try another starting temperature with the same tray.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Using the freezer’s wattage',
            'The appliance rating cannot tell you the heat transfer through one cavity. Airflow and tray material affect K.',
          ],
          [
            'Treating the time as a guarantee',
            'Water can supercool below 0 °C before ice forms. The estimate assumes steady conditions and gives no food safety advice.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How long does it take for water to freeze?',
        `A small ice cube can freeze in about ${minutes(20)} minutes. That’s for 20 ml of water starting at 20 °C in a −18 °C freezer, with heat transfer of 0.10 W/K. Larger amounts usually take longer.`,
      ],
      [
        'What temperature does water freeze at?',
        'Pure water normally starts to freeze at 0 °C. It still has to release heat as it turns to ice, so the water can reach freezing point before the whole cube is solid.',
      ],
      [
        'Does a full ice cube tray take longer to freeze?',
        'The calculator assumes identical cubes freeze at the same rate. Enter the volume of one cavity and the number of cavities. In practice, airflow and the freezer’s load can affect the time.',
      ],
      [
        'Why do some ice cube trays freeze faster than others?',
        'Shallow moulds can expose more water to cooling than deep ones. To estimate heat transfer for your tray, time one cube until solid. Enter that time, its volume and both temperatures under Tray timing.',
      ],
      [
        'Can I use this calculator for drinks other than water?',
        'It’s designed for water. Sugar and other dissolved ingredients can change the freezing point. The model needs a positive volume and heat transfer rate, water at or above 0 °C and a freezer between −273.15 °C and 0 °C, excluding both limits.',
      ],
    ],
    sources: [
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
