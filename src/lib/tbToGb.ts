import { exact, picks } from './exact';
import { binarySource } from './storage';
import {
  forwardSizes as gbForwardSizes,
  storageUnits,
  tbBytesCount,
  tbCalculation,
  tbChartTitle,
  tbUnitsText,
} from './terabytes';
import type { ToolForm, Values } from './toolForm';

export const tbForwardSizes = [0.1, 0.25, 0.5, 1, 1.5, 2, 3, 4, 5, 8, 10, 12, 16, 32, 100];
export const tbReverseSizes = gbForwardSizes;

export const unitBytesMap: Record<string, bigint> = {
  KB: 1_000n,
  MB: 1_000_000n,
  GB: 1_000_000_000n,
  TB: 1_000_000_000_000n,
  KiB: 1_024n,
  MiB: 1_048_576n,
  GiB: 1_073_741_824n,
  TiB: 1_099_511_627_776n,
};

export const estimatorPresets: Record<string, { label: string; size: string; unit: string }> = {
  photos: { label: 'Photos (4 MB)', size: '4', unit: 'MB' },
  music: { label: 'Music files (5 MB)', size: '5', unit: 'MB' },
  pdf: { label: 'PDF documents (2 MB)', size: '2', unit: 'MB' },
  hd: { label: 'HD movies (4 GB)', size: '4', unit: 'GB' },
  '4k': { label: '4K movies (20 GB)', size: '20', unit: 'GB' },
  games: { label: 'Games (100 GB)', size: '100', unit: 'GB' },
  custom: { label: 'Custom file size', size: '', unit: 'GB' },
};

// Map tbToGb's direction (forward = TB->GB) to terabytes.ts convention (reverse = TB->GB)
const asTbEngine = (v: Values): Values => ({
  ...v,
  mode: v.mode === 'binary' ? 'binary' : 'decimal',
  direction: v.direction === 'reverse' ? 'forward' : 'reverse',
});

export function tbToGbPresets(mode: string, reverse: boolean): [label: string, value: string][] {
  const [small, big] = storageUnits(mode);
  const unit = reverse ? small : big;
  const list = reverse ? [64, 128, 256, 512, 1000, 1024] : [0.5, 1, 2, 4, 8, 16];
  return list.map((n) => [exact(n).full() + ' ' + unit, String(n)]);
}

export function tbToGbChartTitle(mode: string, reverse: boolean) {
  return tbChartTitle(mode, !reverse);
}

export function tbToGbChart(mode: string, reverse: boolean) {
  const [small, big] = storageUnits(mode);
  const binary = mode === 'binary';
  const div = binary ? 1024n : 1000n;
  const smallName = binary ? 'Gibibytes (GiB)' : 'Gigabytes (GB)';
  const bigName = binary ? 'Tebibytes (TiB)' : 'Terabytes (TB)';
  const headers = reverse ? [smallName, bigName] : [bigName, smallName];
  const rows = (reverse ? tbReverseSizes : tbForwardSizes).map((n) => {
    const input = exact(n);
    const out = reverse ? input.over(div) : input.times(div);
    return [
      input.full() + ' ' + (reverse ? small : big),
      (binary && reverse ? out.show(7) : out.full()) + ' ' + (reverse ? big : small),
    ];
  });
  return { headers, rows };
}

export function tbToGbUnitsText(v: Values) {
  return tbUnitsText(asTbEngine(v));
}

export function tbToGbCalculation(v: Values) {
  return tbCalculation(asTbEngine(v));
}

export function tbToGbBytes(v: Values) {
  return tbBytesCount(asTbEngine(v));
}

export function formatStorageBytes(rawBytes: bigint, binary = false) {
  if (rawBytes === 0n) return '0 bytes';
  if (rawBytes === 1n) return '1 byte';
  const units: [string, bigint][] = binary
    ? [['TiB', 1_099_511_627_776n], ['GiB', 1_073_741_824n], ['MiB', 1_048_576n], ['KiB', 1_024n]]
    : [['TB', 1_000_000_000_000n], ['GB', 1_000_000_000n], ['MB', 1_000_000n], ['KB', 1_000n]];
  for (const [label, factor] of units) {
    if (rawBytes >= factor) {
      return exact(rawBytes).over(factor).show(2) + ' ' + label;
    }
  }
  return rawBytes.toLocaleString('en-GB') + ' bytes';
}

export interface CapacityEstimate {
  heading: string;
  countText: string;
  remainingText: string;
  equation: string;
}

export function estimateCapacity(v: Values, fileSizeRaw: string, fileUnit: string): CapacityEstimate {
  const n = exact(v.amount);
  const reverse = v.direction === 'reverse';
  const mode = v.mode === 'binary' ? 'binary' : 'decimal';
  const [small, big] = storageUnits(mode);
  const storageLabel = n.full() + ' ' + (reverse ? small : big);
  const heading = `How much can ${storageLabel} store?`;

  const fileFactor = unitBytesMap[fileUnit];
  if (!fileFactor) throw Error('Choose a supported file size unit.');
  let fileSize;
  try {
    fileSize = exact(fileSizeRaw);
  } catch {
    throw Error('Enter a valid average file size above zero.');
  }
  if (!fileSize.n) throw Error('Enter a valid average file size above zero.');

  const storageBytes = tbToGbBytes(v);
  const fileBytes = fileSize.times(fileFactor);
  const ratio = storageBytes.over(fileBytes);
  const files = ratio.floor();
  const remainder = storageBytes.minus(fileBytes.times(files));
  const remBytes = remainder.floor();

  const fileDisplay = fileSize.full() + ' ' + fileUnit;
  const countText =
    files === 0n
      ? storageBytes.n === 0n
        ? '0 files'
        : '0 complete files (one file is larger than your storage space)'
      : files.toLocaleString('en-GB') +
        (files === 1n ? ' complete file' : ' complete files');

  const remainingText =
    files === 0n || remainder.n === 0n
      ? ''
      : (remainder.n % remainder.d === 0n
          ? formatStorageBytes(remBytes, mode === 'binary')
          : remainder.over(unitBytesMap[fileUnit]).show(2) + ' ' + fileUnit) +
        ' remaining';

  // Build readable equation in matching units when clean, otherwise exact bytes
  const storageInUnit = storageBytes.over(fileFactor);
  const roundedNote = remainder.n === 0n ? '' : ' (rounded down)';
  const equation =
    storageInUnit.n % storageInUnit.d === 0n
      ? `${storageInUnit.full()} ${fileUnit} ÷ ${fileDisplay} = ${files.toLocaleString('en-GB')} ${files === 1n ? 'file' : 'files'}${roundedNote}`
      : `${storageBytes.full()} bytes ÷ ${fileBytes.full()} bytes = ${files.toLocaleString('en-GB')} ${files === 1n ? 'file' : 'files'}${roundedNote}`;

  return { heading, countText, remainingText, equation };
}

export const tbToGb: ToolForm = {
  rows: [
    [
      {
        id: 'mode',
        label: 'Storage units',
        kind: 'tabs',
        value: 'decimal',
        options: { decimal: 'TB ↔ GB', binary: 'TiB ↔ GiB' },
      },
    ],
    [{ id: 'amount', label: 'Terabytes (TB)', value: '1' }],
  ],
  helper: '',
  presets: picks([0.5, 1, 2, 4, 8, 16]),
  calculate(v) {
    const n = exact(v.amount);
    const reverse = v.direction === 'reverse';
    const mode = v.mode === 'binary' ? 'binary' : 'decimal';
    const [small, big] = storageUnits(mode);
    const div = mode === 'binary' ? 1024n : 1000n;
    const out = reverse ? n.over(div) : n.times(div);
    const fromUnit = reverse ? small : big;
    const toUnit = reverse ? big : small;
    return {
      main: out.full() + ' ' + toUnit,
      copy: out.full(false) + ' ' + toUnit,
      detail: `${n.full()} ${fromUnit} = ${out.full()} ${toUnit}`,
      key: `${n.full()} ${fromUnit}`,
      swap: {
        amount: out.full(false),
        direction: reverse ? 'forward' : 'reverse',
      },
    };
  },
  table: tbToGbChart('decimal', false),
  guide: {
    formula: 'GB = TB × 1,000',
    sections: [
      ['How to convert terabytes to gigabytes', ''],
      [
        tbToGbChartTitle('decimal', false),
        'Switch between TB ↔ GB and TiB ↔ GiB above, or press Swap to reverse the chart.',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How many gigabytes are in 1 TB?',
        'There are exactly 1,000 gigabytes in one terabyte. Multiply the number of terabytes by 1,000 to find the equivalent number of gigabytes.',
      ],
      [
        'Is 1 TB equal to 1,000 GB or 1,024 GB?',
        'One terabyte equals 1,000 gigabytes. The figure 1,024 applies to binary storage units, where one tebibyte (TiB) equals 1,024 gibibytes (GiB).',
      ],
      [
        'How many GB are in 0.5 TB?',
        '0.5 TB is equal to 500 GB. Since one terabyte contains 1,000 GB, half a terabyte contains 500 GB.',
      ],
      [
        'Is 1 TB twice as much as 512 GB?',
        'Not quite. Twice 512 GB is 1,024 GB, which is 24 GB more than 1 TB. A 1 TB drive offers 488 GB more advertised storage than a 512 GB drive.',
      ],
      [
        'Why does my 1 TB drive show less than 1,000 GB?',
        'Some operating systems display storage using binary measurements. A 1 TB drive contains about 931.32 GiB. Formatting, system files and reserved space can further reduce the capacity available to you.',
      ],
    ],
    sources: [binarySource],
  },
};
