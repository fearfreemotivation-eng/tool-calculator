import { exact } from './exact';
import { binarySource, mb, mib, capacity, fromBytes, toBytes } from './storage';
import { places, type ToolForm } from './toolForm';
const sizes = [1, 1024, 500000, 1000000, 1048576, 5242880];
const digits = places(12, 6);
delete digits.options!['0'];
delete digits.options!['1'];
export const bytes: ToolForm = {
  rows: [
    [digits],
    [{ id: 'amount', label: 'Bytes (B)', kind: 'numeric', value: '1,000,000' }],
  ],
  helper: 'Enter a whole byte count or choose a file below.',
  calculate: (v) => (v.direction === 'reverse' ? toBytes(v) : fromBytes(v)),
  table: {
    headers: ['Bytes', 'MB', 'MiB'],
    rows: sizes.map((n) => [
      exact(n).full(),
      exact(n).over(mb).full(),
      exact(n).over(mib).full(),
    ]),
  },
  guide: {
    formula: 'MB = bytes ÷ 1,000,000',
    sections: [
      [
        'Reading a file size',
        'For mebibytes (MiB), divide by 1,048,576 instead. Multiply bytes by 8 to count bits. A lowercase b means bits, so Mb means megabits. MB/s tells you how many megabytes move each second.',
      ],
      [
        'File sizes in MB and MiB',
        'These are the full values before rounding.',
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
            exact(5242880).full() +
              ' B is ' +
              capacity(5242880n, '5') +
              ' a 5 MB limit.',
          ],
        ],
      },
      {
        heading: 'Back to bytes',
        paragraphs: [
          'Multiply the MB figure by 1,000,000 to recover the byte count. Copy keeps the full MB value even if you display fewer decimals.',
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
        'How do I convert bytes into MB?',
        'Divide the byte count by one million.',
      ],
      [
        'How many bytes are in a megabyte?',
        'One megabyte contains ' + exact(mb).full() + ' bytes.',
      ],
      [
        'Is the byte to megabyte conversion decimal?',
        'Yes. The prefix mega means one million.',
      ],
      [
        'Why does 1 byte in MB look like zero?',
        'One byte is ' +
          exact(1).over(mb).full() +
          ' MB. You need six decimal places to see that last digit.',
      ],
      [
        'How do megabytes differ from MiB?',
        'One MiB holds ' + exact(mib - mb).full() + ' more bytes than one MB.',
      ],
      [
        'Does MB/s mean the same as MB?',
        'No. MB measures size and MB/s measures transfer speed.',
      ],
    ],
    sources: [binarySource],
  },
};
