import { mb, mib, binarySource, byteCount, fromBytes, toBytes } from './storage';
import type { ToolForm } from './toolForm';
const sizes = [0.5, 1, 2.5, 5, 10, 25, 100];
const count = (n: number, unit = 'MB') => byteCount(String(n), unit).full();
const partial = byteCount('0.0000015');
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
  helper: 'Copy takes the largest whole byte count that fits.',
  presets: Object.fromEntries(
    sizes.slice(0, -1).map((n) => [String(n), String(n)]),
  ),
  calculate: (v) => {
    const result =
      v.direction === 'reverse'
        ? fromBytes({ ...v, places: '20' })
        : toBytes(v);
    return {
      ...result,
      swap: {
        ...result.swap,
        direction: v.direction === 'reverse' ? 'forward' : 'reverse',
      },
    };
  },
  table: {
    headers: ['Size', 'MB in bytes', 'MiB in bytes'],
    rows: sizes.map((n) => [String(n), count(n), count(n, 'MiB')]),
  },
  guide: {
    formula: 'Bytes = MB × 1,000,000 or MiB × 1,048,576',
    sections: [
      [
        'Setting a limit in bytes',
        'Check the unit on the limit first. Choose MB for megabytes or MiB for mebibytes. You can paste the copied digits straight into a whole-byte field.',
      ],
      [
        'Decimal and binary limits',
        'Read across each row to compare the two possible byte counts.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          ['A decimal limit', '2.5 MB = ' + count(2.5) + ' B.'],
          [
            'The difference at 25',
            '25 MiB gives you ' +
              byteCount('25', 'MiB').minus(byteCount('25')).full() +
              ' B more than 25 MB.',
          ],
          [
            'A fraction of a byte',
            '0.0000015 MB = ' +
              partial.full() +
              ' B, so ' +
              partial.floor() +
              ' whole byte fits.',
          ],
        ],
      },
      {
        heading: 'From bytes to the selected unit',
        paragraphs: [
          'Swap and enter the byte count. The calculator divides by the multiplier for your chosen unit.',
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
