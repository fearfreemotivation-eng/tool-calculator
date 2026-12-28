import { bytesChart } from './bytes';
import { exact } from './exact';
import { kb, mb, gb, mib, binarySource, byteCount, fromBytes, toBytes } from './storage';
import type { ToolForm, Values } from './toolForm';

const forwardSizes = [0.1, 0.25, 0.5, 1, 2, 2.5, 5, 10, 15, 20, 25, 50, 100, 500, 1000];
const forwardPresetValues = ['0.5', '1', '2.5', '5', '10', '25'];

export function mbPresets(reverse: boolean, unit = 'MB'): [label: string, value: string][] {
  if (!reverse) return forwardPresetValues.map((n) => [n + ' ' + unit, n]);
  return forwardPresetValues.map((n) => {
    const count = byteCount(n, unit);
    const full = count.full();
    return [full + ' bytes', count.full(false)];
  });
}

export function mbChartTitle(reverse: boolean, unit = 'MB') {
  return reverse ? 'Bytes to ' + unit + ' conversion chart' : unit + ' to bytes conversion chart';
}

export function mbChart(reverse: boolean, unit = 'MB') {
  if (reverse) {
    const grid = bytesChart(false);
    if (unit === 'MiB') {
      return {
        headers: [grid.headers[0], grid.headers[2], grid.headers[1]],
        rows: grid.rows.map(([b, dec, bin]) => [b, bin, dec]),
      };
    }
    return grid;
  }
  const binary = unit === 'MiB';
  return {
    headers: binary ? ['Size', 'MiB in bytes', 'MB in bytes'] : ['Size', 'MB in bytes', 'MiB in bytes'],
    rows: forwardSizes.map((n) => {
      const dec = byteCount(String(n), 'MB').full();
      const bin = byteCount(String(n), 'MiB').full();
      return binary ? [String(n), bin, dec] : [String(n), dec, bin];
    }),
  };
}

export function mbByteLabel(raw: string, unit = 'MB') {
  const count = byteCount(raw, unit);
  return count.full() + (count.n === count.d ? ' byte' : ' bytes');
}

export function mbUnitsText(v: Values) {
  const unit = v.unit === 'MiB' ? 'MiB' : 'MB';
  const count = byteCount(v.amount, unit);
  const other = unit === 'MiB'
    ? count.over(mb).show(6) + ' MB'
    : count.over(mib).show(6) + ' MiB';
  return [
    count.over(kb).show(6) + ' KB',
    count.times(8).full() + ' bits',
    count.over(gb).show(6) + ' GB',
    other,
  ].join('\n');
}

export function mbCompareLines(amount: string) {
  const n = exact(amount);
  const dec = byteCount(amount, 'MB');
  const bin = byteCount(amount, 'MiB');
  const diff = bin.minus(dec);
  const unitWord = (value: ReturnType<typeof byteCount>) => (value.n === value.d ? ' byte' : ' bytes');
  return [
    n.full() + ' MB = ' + dec.full() + unitWord(dec),
    n.full() + ' MiB = ' + bin.full() + unitWord(bin),
    'Difference = ' + diff.full() + unitWord(diff),
  ];
}

export function mbFractionalNote(v: Values) {
  if (v.direction === 'reverse') return '';
  const unit = v.unit === 'MiB' ? 'MiB' : 'MB';
  const count = byteCount(v.amount, unit);
  if (count.n % count.d === 0n) return '';
  const whole = count.floor();
  if (whole === 0n)
    return 'This is less than one whole byte. Copy will use 0 bytes. Swap uses 0 bytes.';
  if (whole === 1n)
    return 'Copy will use 1 whole byte. Swap uses 1 byte (the fraction is dropped).';
  return 'Copy will use ' + whole.toLocaleString('en-GB') + ' whole bytes. Swap uses whole bytes (any fraction is dropped).';
}

const partial = byteCount('0.0000015');
const count = (n: number, unit = 'MB') => byteCount(String(n), unit).full();

export const megabytes: ToolForm = {
  rows: [
    [
      {
        id: 'unit',
        label: 'Size unit',
        value: 'MB',
        options: { MB: 'MB (decimal)', MiB: 'MiB (binary)' },
      },
    ],
    [{ id: 'amount', label: 'Megabytes (MB)', value: '1' }],
  ],
  helper: '',
  presets: Object.fromEntries(forwardPresetValues.map((n) => [n + ' MB', n])),
  calculate: (v) => {
    const result =
      v.direction === 'reverse'
        ? fromBytes({ ...v, places: '12' })
        : toBytes(v);
    return {
      ...result,
      swap: {
        ...result.swap,
        direction: v.direction === 'reverse' ? 'forward' : 'reverse',
      },
    };
  },
  table: mbChart(false, 'MB'),
  guide: {
    formula: 'Bytes = MB × 1,000,000',
    sections: [
      [
        'How to convert MB to bytes',
        '',
      ],
      [
        mbChartTitle(false, 'MB'),
        'Read across each row to compare decimal MB and binary MiB byte counts.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          ['A decimal limit', '2.5 MB = ' + count(2.5) + ' bytes.'],
          [
            'The difference at 25',
            '25 MiB gives you ' +
              byteCount('25', 'MiB').minus(byteCount('25')).full() +
              ' bytes more than 25 MB.',
          ],
          [
            'A fraction of a byte',
            '0.0000015 MB = ' +
              partial.full() +
              ' bytes, so ' +
              partial.floor() +
              ' whole byte fits.',
          ],
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Rounding a limit up',
            'Even a single extra byte can put a file over the limit. Copy drops any fraction.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How many bytes are in 1 MB?',
        `There are ${count(1)} bytes in a decimal megabyte (MB). A binary mebibyte (MiB) contains ${count(1, 'MiB')} bytes. Check the unit shown next to your file size.`,
      ],
      [
        'How do I convert MB to bytes?',
        `Multiply the size in MB by ${count(1)}, or move the decimal point six places to the right. For example, 2.5 MB gives ${count(2.5)} bytes. Keep any fractional part until after multiplication.`,
      ],
      [
        'How many KB are in 1 MB?',
        `There are ${Math.sqrt(Number(mb)).toLocaleString('en-GB')} kilobytes (KB) in 1 decimal megabyte (MB). In binary units, 1 mebibyte (MiB) contains ${Math.sqrt(Number(mib)).toLocaleString('en-GB')} kibibytes (KiB). Check the unit beside the file size before converting.`,
      ],
      [
        'Can a file size include half a byte?',
        'No. Use the largest whole number of bytes that fits. Copy takes that value for you. Rounding up could exceed the limit because a file size must be a whole number of bytes.',
      ],
      [
        'How do I convert MB/s to total bytes?',
        'Multiply the average speed in MB/s by the number of seconds, then convert the result from megabytes to bytes. You need the download time because MB/s measures speed.',
      ],
    ],
    sources: [binarySource],
  },
};
