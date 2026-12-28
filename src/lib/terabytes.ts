import { exact, picks } from './exact';
import { binarySource } from './storage';
import type { ToolForm, Values } from './toolForm';

export const storageUnits = (mode: string) =>
  mode === 'binary' ? ['GiB', 'TiB'] : ['GB', 'TB'];
const divisor = (mode: string) => (mode === 'binary' ? 1024n : 1000n);

const decimalGBBytes = 1_000_000_000n;
const binaryGiBBytes = 1_073_741_824n;
const decimalTBBytes = 1_000_000_000_000n;
const binaryTiBBytes = 1_099_511_627_776n;
const decimalMBBytes = 1_000_000n;
const decimalKBBytes = 1_000n;
const binaryMiBBytes = 1_048_576n;
const binaryKiBBytes = 1_024n;

export const forwardSizes = [0.25, 1, 10, 32, 64, 128, 256, 500, 512, 750, 1000, 1024, 2000, 4000, 8000];
export const reverseSizes = [0.001, 0.01, 0.1, 0.25, 0.5, 1, 1.5, 2, 2.5, 4, 5, 8, 10, 16, 32];

export function tbPresets(mode: string, reverse: boolean): [label: string, value: string][] {
  const [small, big] = storageUnits(mode);
  const unit = reverse ? big : small;
  const list = reverse ? [0.5, 1, 2, 4, 8, 16] : [64, 128, 256, 512, 1000, 1024];
  return list.map((n) => [exact(n).full() + ' ' + unit, String(n)]);
}

export function tbChartTitle(mode: string, reverse: boolean) {
  const [small, big] = storageUnits(mode);
  return reverse
    ? `${big} to ${small} conversion chart`
    : `${small} to ${big} conversion chart`;
}

export function tbChart(mode: string, reverse: boolean) {
  const [small, big] = storageUnits(mode);
  const binary = mode === 'binary';
  const div = divisor(mode);
  const smallName = binary ? 'Gibibytes (GiB)' : 'Gigabytes (GB)';
  const bigName = binary ? 'Tebibytes (TiB)' : 'Terabytes (TB)';
  const headers = reverse ? [bigName, smallName] : [smallName, bigName];
  const rows = (reverse ? reverseSizes : forwardSizes).map((n) => {
    const input = exact(n);
    const out = reverse ? input.times(div) : input.over(div);
    return [
      input.full() + ' ' + (reverse ? big : small),
      (binary && !reverse ? out.show(7) : out.full()) + ' ' + (reverse ? small : big),
    ];
  });
  return { headers, rows };
}

export function tbBytesCount(v: Values) {
  const n = exact(v.amount);
  const binary = v.mode === 'binary';
  const reverse = v.direction === 'reverse';
  const unitBytes = reverse
    ? (binary ? binaryTiBBytes : decimalTBBytes)
    : (binary ? binaryGiBBytes : decimalGBBytes);
  return n.times(unitBytes);
}

export function tbUnitsText(v: Values) {
  const bytes = tbBytesCount(v);
  if (v.mode === 'binary') {
    return [
      bytes.over(binaryMiBBytes).full() + ' MiB',
      bytes.over(binaryKiBBytes).full() + ' KiB',
      bytes.full() + (bytes.n === bytes.d ? ' byte' : ' bytes'),
      'Approximately ' + bytes.over(decimalGBBytes).show(2) + ' GB',
      'Approximately ' + bytes.over(decimalTBBytes).show(4) + ' TB',
    ].join('\n');
  }
  return [
    bytes.over(decimalMBBytes).full() + ' MB',
    bytes.over(decimalKBBytes).full() + ' KB',
    bytes.full() + (bytes.n === bytes.d ? ' byte' : ' bytes'),
    'Approximately ' + bytes.over(binaryGiBBytes).show(2) + ' GiB',
    'Approximately ' + bytes.over(binaryTiBBytes).show(4) + ' TiB',
  ].join('\n');
}

export interface TbCalcSteps {
  heading: string;
  formula: string;
  start: string;
  step2Title: string;
  step2Note: string;
  equation: string;
  result: string;
}

export function tbCalculation(v: Values): TbCalcSteps {
  const n = exact(v.amount);
  const binary = v.mode === 'binary';
  const reverse = v.direction === 'reverse';
  const [small, big] = storageUnits(v.mode);
  const div = divisor(v.mode);
  const divText = div.toLocaleString('en-GB');
  const out = reverse ? n.times(div) : n.over(div);
  const fromUnit = reverse ? big : small;
  const toUnit = reverse ? small : big;
  const longFrom = binary
    ? (reverse ? 'tebibytes' : 'gibibytes')
    : (reverse ? 'terabytes' : 'gigabytes');
  const longTo = binary
    ? (reverse ? 'gibibytes' : 'tebibytes')
    : (reverse ? 'gigabytes' : 'terabytes');
  const op = reverse ? '×' : '÷';
  return {
    heading: longFrom.charAt(0).toUpperCase() + longFrom.slice(1) + ' to ' + longTo + ' formula',
    formula: `${toUnit} = ${fromUnit} ${op} ${divText}`,
    start: `${n.full()} ${fromUnit}`,
    step2Title: `Step 2 — ${reverse ? 'Multiply' : 'Divide'} by ${divText}`,
    step2Note: `There are ${divText} ${binary ? 'gibibytes in one tebibyte' : 'gigabytes in one terabyte'}.`,
    equation: `${n.full()} ${op} ${divText} = ${out.full()}`,
    result: `${n.full()} ${fromUnit} = ${out.full()} ${toUnit}`,
  };
}

export interface TbComparison {
  summary: string;
  percentText: string;
  detail: string;
  fill: number;
  ariaText: string;
}

export function tbComparison(v: Values): TbComparison {
  const n = exact(v.amount);
  const binary = v.mode === 'binary';
  const reverse = v.direction === 'reverse';
  const [small, big] = storageUnits(v.mode);
  const div = divisor(v.mode);
  const bigValue = reverse ? n : n.over(div);
  const smallValue = reverse ? n.times(div) : n;
  const bigWord = binary ? 'tebibyte' : 'terabyte';
  const bigWordPlural = binary ? 'tebibytes' : 'terabytes';

  const summary = reverse
    ? `${n.full()} ${big} = ${smallValue.full()} ${small}`
    : `${n.full()} ${small} = ${bigValue.full()} ${big}`;

  const pct = bigValue.times(100);
  const pctShown = pct.show(2) + '%';
  const fillRaw = Number(pct.show(4, false));
  const fill = Number.isFinite(fillRaw) ? Math.min(100, Math.max(0, fillRaw)) : 100;

  let detail: string;
  if (bigValue.n === 0n) {
    detail = `You would need ${div.toLocaleString('en-GB')} ${small} to reach 1 ${big}.`;
  } else if (bigValue.n < bigValue.d) {
    const remaining = exact(div).minus(smallValue);
    detail = `You would need another ${remaining.full()} ${small} to reach 1 ${big}.`;
  } else {
    const whole = bigValue.floor();
    const remainder = smallValue.minus(exact(whole).times(div));
    const wholeLabel = whole === 1n ? `one full ${bigWord}` : `${whole.toLocaleString('en-GB')} full ${bigWordPlural}`;
    detail = remainder.n === 0n
      ? `Exactly ${wholeLabel}.`
      : `That's ${wholeLabel} and another ${remainder.full()} ${small}.`;
  }

  return {
    summary,
    percentText: `${pctShown} of 1 ${big}`,
    detail,
    fill,
    ariaText: `${pctShown} of 1 ${big}`,
  };
}

export const terabytes: ToolForm = {
  rows: [
    [
      {
        id: 'mode',
        label: 'Storage units',
        kind: 'tabs',
        value: 'decimal',
        options: { decimal: 'GB ↔ TB', binary: 'GiB ↔ TiB' },
      },
    ],
    [{ id: 'amount', label: 'Gigabytes (GB)', value: '1000' }],
  ],
  helper: '',
  presets: picks([64, 128, 256, 512, 1000, 1024]),
  calculate({ amount, mode, direction }) {
    const n = exact(amount),
      reverse = direction === 'reverse';
    const [small, big] = storageUnits(mode);
    const div = divisor(mode);
    const result = reverse ? n.times(div) : n.over(div);
    const unit = reverse ? small : big;
    const inputUnit = reverse ? big : small;
    return {
      main: result.full() + ' ' + unit,
      copy: result.full(false) + ' ' + unit,
      detail: n.full() + ' ' + inputUnit,
      key: n.full() + ' ' + inputUnit,
      swap: {
        amount: result.full(false),
        direction: reverse ? 'forward' : 'reverse',
      },
    };
  },
  table: tbChart('decimal', false),
  guide: {
    formula: 'TB = GB ÷ 1,000',
    sections: [
      ['How to convert GB to TB', ''],
      [
        tbChartTitle('decimal', false),
        'Switch between GB ↔ TB and GiB ↔ TiB above, or press Swap to reverse the chart.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          ['A small file', '0.25 GB = 0.00025 TB.'],
          [
            'The same number on two scales',
            '1,024 GB = 1.024 TB, while 1,024 GiB = 1 TiB.',
          ],
          ['A drive labelled in terabytes', '2.5 TB = 2,500 GB.'],
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Mixing bits and bytes',
            'An uppercase B means bytes. A lowercase b means bits. One byte contains eight bits.',
          ],
          [
            'Using 1,024 for GB',
            'Check for the i before choosing the binary scale.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How many GB are in 1 TB?',
        'One decimal terabyte contains 1,000 GB. In binary units, one TiB contains 1,024 GiB. So 1,024 GB is 1.024 TB.',
      ],
      [
        'How do I convert GB to TB?',
        'Divide the number of gigabytes by 1,000, or move the decimal point three places to the left. For example, 0.25 GB equals 0.00025 TB. Keep the full figure until the end.',
      ],
      [
        'How do I convert TB to GB?',
        'Multiply decimal terabytes by 1,000 to get gigabytes. For binary units, multiply TiB by 1,024 to get GiB. Use Swap if you want to start with the larger unit.',
      ],
      [
        'What order do KB, MB, GB and TB go in?',
        'From smallest to largest, the decimal units are KB, MB, GB and TB. Each unit contains 1,000 of the one before it. The corresponding binary units are KiB, MiB, GiB and TiB, with 1,024 of each smaller unit in the next.',
      ],
      [
        'Why does a 1 TB hard drive show only 931 GB?',
        "A 1 TB hard drive contains 1,000,000,000,000 bytes. Some operating systems count these bytes using binary units, which gives a reading of approximately 931.32 GiB. Some software still displays GB as a label for that binary measurement. The storage hasn't disappeared. It's being measured differently. Formatting and system files can also reduce the space available for your own files.",
      ],
    ],
    sources: [binarySource],
  },
};
