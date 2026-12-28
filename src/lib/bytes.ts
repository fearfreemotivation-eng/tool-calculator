import { exact } from './exact';
import { binarySource, kb, mb, gb, mib, fromBytes, toBytes } from './storage';
import { places, type ToolForm, type Values } from './toolForm';

export const bytesPresets: Record<string, string> = {
  '1 KB': '1000',
  '100 KB': '100000',
  '500 KB': '500000',
  '1 MB': '1000000',
  '5 MB': '5000000',
  '10 MB': '10000000',
};

const forwardSizes = [
  1, 100, 1000, 1024, 10000, 100000, 500000, 1000000, 1048576, 2000000,
  5000000, 5242880, 10000000, 25000000, 100000000,
];
const reverseSizes = [
  0.1, 0.25, 0.5, 1, 2, 2.5, 4, 5, 8, 10, 16, 25, 50, 100, 1000,
];

export const bytesChartTitle = (reverse: boolean) =>
  reverse ? 'MB to bytes conversion chart' : 'Bytes to MB conversion chart';

export function bytesChart(reverse: boolean) {
  if (reverse) {
    return {
      headers: ['Size', 'MB in bytes', 'MiB in bytes'],
      rows: reverseSizes.map((n) => [
        String(n),
        exact(n).times(mb).full(),
        exact(n).times(mib).full(),
      ]),
    };
  }
  return {
    headers: ['Bytes', 'MB', 'MiB'],
    rows: forwardSizes.map((n) => [
      exact(n).full(),
      exact(n).over(mb).full(),
      exact(n).over(mib).show(n < 10 ? 10 : 6),
    ]),
  };
}

export function bytesUnitsText(v: Values) {
  const size = exact(v.amount);
  if (size.n % size.d || v.amount.includes('.'))
    throw Error('Enter a whole number of bytes.');
  const d = Number(v.places ?? '6');
  return [
    size.over(mib).show(d) + ' MiB',
    size.over(kb).show(d) + ' KB',
    size.over(gb).show(d) + ' GB',
    size.times(8).full() + ' bits',
  ].join('\n');
}

const digits = places(12, 6);
delete digits.options!['0'];
delete digits.options!['1'];

export const bytes: ToolForm = {
  rows: [
    [digits],
    [{ id: 'amount', label: 'Bytes (B)', kind: 'numeric', value: '1,000,000' }],
  ],
  presets: bytesPresets,
  helper: 'Enter a whole byte count or choose a file below.',
  calculate: (v) => (v.direction === 'reverse' ? toBytes(v) : fromBytes(v)),
  table: bytesChart(false),
  guide: {
    formula: 'MB = Bytes ÷ 1,000,000',
    sections: [
      [
        'How to convert bytes to MB',
        'One megabyte contains exactly 1,000,000 bytes. To convert bytes to MB, simply divide the number of bytes by 1,000,000.',
      ],
      [
        bytesChartTitle(false),
        'Values in MiB are rounded to six decimal places, with extra precision kept for very small sizes.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A one-megabyte file',
            exact(mb).full() + ' B = ' + exact(mb).over(mb).full() + ' MB.',
          ],
          [
            'A binary unit',
            exact(mib).full() +
              ' B = ' +
              exact(mib).over(mib).full() +
              ' MiB = ' +
              exact(mib).over(mb).full() +
              ' MB.',
          ],
          [
            'A 5 MB upload limit',
            exact(5242880).full() + ' B is 242,880 B over a 5 MB limit.',
          ],
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Checking a rounded size',
            'A file can display as 5 MB and still exceed the limit. The check uses the original byte count.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How do I convert bytes to MB?',
        `Divide the number of bytes by ${exact(mb).full()} to get decimal megabytes (MB). For binary mebibytes (MiB), divide by ${exact(mib).full()} instead. Enter a whole number of bytes.`,
      ],
      [
        'How many bytes are in 1 MB?',
        `One decimal megabyte contains ${exact(mb).full()} bytes. One binary mebibyte contains ${exact(mib - mb).full()} more bytes. MB measures file size, while MB/s measures transfer speed.`,
      ],
      [
        'How do I convert bytes to MB in Excel?',
        `If A1 contains the number of bytes, type =A1/${mb} in another cell for decimal megabytes (MB). For binary mebibytes (MiB), use =A1/${mib} instead. Label the column with the unit you chose.`,
      ],
      [
        'Why does my file show as 0 MB?',
        `A positive byte count will not round down to zero. One byte is ${exact(1).over(mb).full()} MB, and the calculator automatically keeps significant digits when fewer decimals are selected. Enter whole bytes even when the answer in MB is fractional.`,
      ],
      [
        'Is my file too big to upload?',
        'Compare the original byte count with the limit in the same units. A file just over the limit can round to the same displayed size as one just under it. Check the spare or excess bytes.',
      ],
    ],
    sources: [binarySource],
  },
};
