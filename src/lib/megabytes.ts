import { binarySource, byteCount, fromBytes, toBytes } from './storage';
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
        'How much is one megabyte in bytes?',
        'A 1 MB allowance gives you ' + count(1) + ' bytes.',
      ],
      [
        'How do I convert MB to bytes?',
        'Move the decimal point six places to the right. Add zeros if needed.',
      ],
      ['What is 2.5 megabytes in bytes?', 'You get ' + count(2.5) + ' bytes.'],
      [
        'Why is a MiB larger than a megabyte?',
        'A MiB is two to the power of 20 bytes, which is ' +
          count(1, 'MiB') +
          ' bytes.',
      ],
      [
        'Does "MBs to bytes" mean MB or MB/s?',
        'For a file size, “MBs” usually means megabytes. MB/s is a rate, so you’d also need the transfer time.',
      ],
      [
        'Can I use a fraction of a byte as a file limit?',
        'Files use whole bytes. Use the whole number shown below a fractional answer.',
      ],
    ],
    sources: [binarySource],
  },
};
