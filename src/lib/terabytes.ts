import { exact, picks } from './exact';
import { binarySource } from './storage';
import type { ToolForm } from './toolForm';
export const storageUnits = (mode: string) =>
  mode === 'binary' ? ['GiB', 'TiB'] : ['GB', 'TB'];
const divisor = (mode: string) => (mode === 'binary' ? 1024 : 1000);
const larger = (n: number, mode = 'decimal') =>
  exact(n).over(divisor(mode)).full();
const sizes = [0.25, 1, 64, 256, 512, 1000, 1024, 2000];
const rows = (values: number[], mode: string) => {
  const [small, big] = storageUnits(mode);
  return values.map((n) => [
    exact(n).full() + ' ' + small,
    larger(n, mode) + ' ' + big,
  ]);
};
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
  helper: 'Match the unit letters to the size on your device.',
  presets: picks([0.25, 64, 512, 1000, 1024]),
  calculate({ amount, mode, direction }) {
    const n = exact(amount),
      reverse = direction === 'reverse';
    const [small, big] = storageUnits(mode);
    const result = reverse ? n.times(divisor(mode)) : n.over(divisor(mode));
    const unit = reverse ? small : big;
    return {
      main: result.full() + ' ' + unit,
      copy: result.full(false) + ' ' + unit,
      detail: '1 ' + big + ' = ' + exact(divisor(mode)).full() + ' ' + small,
      key: reverse ? undefined : n.full() + ' ' + small,
      swap: {
        amount: result.full(false),
        direction: reverse ? 'forward' : 'reverse',
      },
    };
  },
  table: {
    headers: ['Smaller unit (GB or GiB)', 'Larger unit (TB or TiB)'],
    rows: [...rows(sizes, 'decimal'), ...rows([512, 1024], 'binary')],
  },
  guide: {
    formula: 'TB = GB ÷ 1,000 · TiB = GiB ÷ 1,024',
    sections: [
      [
        'Which divisor to use',
        'For gigabytes and terabytes, use the decimal scale. The extra i in GiB and TiB marks binary units called gibibytes and tebibytes.',
      ],
      [
        'Decimal and binary storage sizes',
        'The last two rows use binary units. Each answer is exact.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          ['A small file', '0.25 GB = ' + larger(0.25) + ' TB.'],
          [
            'The same number on two scales',
            '1,024 GB = ' +
              larger(1024) +
              ' TB, while 1,024 GiB = ' +
              larger(1024, 'binary') +
              ' TiB.',
          ],
          [
            'A drive labelled in terabytes',
            '2.5 TB = ' +
              exact('2.5').times(divisor('decimal')).full() +
              ' GB.',
          ],
        ],
      },
      {
        heading: 'Back to gigabytes or gibibytes',
        paragraphs: [
          'Use Swap to multiply TB by 1,000 or TiB by 1,024. Copy keeps all the digits and removes the grouping commas.',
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
        `One decimal terabyte contains ${exact(divisor('decimal')).full()} GB. In binary units, one TiB contains ${exact(divisor('binary')).full()} GiB. So 1,024 GB is ${larger(1024)} TB.`,
      ],
      [
        'How do I convert GB to TB?',
        `Divide the number of gigabytes by ${exact(divisor('decimal')).full()}, or move the decimal point three places to the left. For example, 0.25 GB equals ${larger(0.25)} TB. Keep the full figure until the end.`,
      ],
      [
        'How do I convert TB to GB?',
        'Multiply decimal terabytes by 1,000 to get gigabytes. For binary units, multiply TiB by 1,024 to get GiB. Use Swap if you want to start with the larger unit.',
      ],
      [
        'What order do KB, MB, GB and TB go in?',
        `From smallest to largest, the decimal units are KB, MB, GB and TB. Each unit contains ${exact(divisor('decimal')).full()} of the one before it. The corresponding binary units are KiB, MiB, GiB and TiB, with ${exact(divisor('binary')).full()} of each smaller unit in the next.`,
      ],
      [
        'Why does my hard drive show less space than advertised?',
        'Some systems report capacity in binary units. A GiB holds more bytes than a GB, so the same byte count gives fewer GiB. Check the unit letters before comparing the drive label with the display.',
      ],
    ],
    sources: [binarySource],
  },
};
