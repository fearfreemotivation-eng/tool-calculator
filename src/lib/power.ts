import { parse } from './convert';
import { decimal } from './measure';
import type { ToolForm } from './toolForm';
export function powerAt(amps: number, volts: number, pf = 1, three = false) {
  const va = (three ? Math.sqrt(3) : 1) * volts * amps;
  return { va, watts: va * pf };
}
const watts = (amps: number, v = 230, pf = 1, three = false) =>
  decimal(powerAt(amps, v, pf, three).watts);
export const power: ToolForm = {
  rows: [
    [
      {
        id: 'mode',
        label: 'Supply',
        value: 'single',
        options: {
          single: 'AC single-phase',
          dc: 'DC',
          three: 'Balanced AC three-phase',
        },
      },
    ],
    [
      { id: 'volts', label: 'Volts (V)', value: '230' },
      {
        id: 'factor',
        label: 'Power factor',
        value: '1',
        when: { mode: 'single three' },
      },
    ],
    [{ id: 'amount', label: 'Amps (A)', value: '5' }],
  ],
  helper: 'Example settings. Leave power factor blank if unknown.',
  calculate({ amount, mode, volts, factor, direction }) {
    const n = parse(amount),
      v = parse(volts),
      ac = mode !== 'dc',
      three = mode === 'three',
      reverse = direction === 'reverse';
    if (v <= 0) throw Error('Voltage must be above zero.');
    if (n < 0) throw Error('Enter zero or more.');
    const unknown = ac && !factor.trim(),
      pf = ac ? (unknown ? 0 : parse(factor)) : 1;
    if (pf < 0 || pf > 1) throw Error('Power factor must be between 0 and 1.');
    if (reverse && !pf)
      throw Error('Enter a power factor above zero to find amps.');
    const a = reverse ? n / powerAt(1, v, pf, three).watts : n;
    const { va, watts } = powerAt(a, v, pf, three);
    if (unknown)
      return {
        main: decimal(va) + ' VA',
        detail: 'Enter power factor to see watts.',
      };
    return {
      main: reverse ? decimal(a) + ' A' : decimal(watts) + ' W',
      detail:
        decimal(watts / 1000, 5) +
        ' kW' +
        (ac ? ' · ' + decimal(va) + ' VA' : ''),
      key:
        !reverse && mode === 'single' && v === 230 && (pf === 1 || pf === 0.8)
          ? String(n)
          : undefined,
      swap: pf
        ? {
            amount: (reverse ? a : watts).toLocaleString('en-GB', {
              useGrouping: false,
              maximumSignificantDigits: 17,
            }),
            direction: reverse ? 'forward' : 'reverse',
          }
        : undefined,
    };
  },
  table: {
    headers: ['Amps', 'W at PF 1', 'W at PF 0.8'],
    rows: [1, 3, 5, 10, 13, 16].map((a) => [
      String(a),
      watts(a),
      watts(a, 230, 0.8),
    ]),
  },
  guide: {
    formula: 'Watts = volts × amps × power factor × phase multiplier',
    sections: [
      [
        'Calculating electrical power',
        'For DC, use 1 for both factors. For AC, use RMS voltage and current. The multiplier is 1 for single-phase and √3 for balanced three-phase, using line-to-line voltage and line current.',
      ],
      [
        '230 V single-phase AC',
        'Watts measure real power. Volt-amperes (VA) measure apparent power. Power factor (PF) is the ratio of watts to VA.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          ['12 V DC', '12 V × 5 A = ' + watts(5, 12) + ' W.'],
          ['230 V single-phase at PF 1', '230 × 13 = ' + watts(13) + ' W.'],
          [
            'Balanced three-phase at PF 0.8',
            '√3 × 400 × 10 × 0.8 ≈ ' + watts(10, 400, 0.8, true) + ' W.',
          ],
        ],
      },
      {
        heading: 'Watts back to amps',
        paragraphs: [
          'Divide watts by voltage, then by the phase multiplier and power factor. You need a known, positive power factor for AC.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Assuming a power factor of 1',
            'Check the equipment data or leave the field blank for VA alone. This calculator does not select fuses or cables.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How do I convert amps to watts?',
        'For DC, multiply amps by volts. For single-phase AC, multiply amps by volts and the power factor. For balanced three-phase AC, multiply the line current by the line-to-line voltage, power factor and √3.',
      ],
      [
        'How many watts is 13 amps at 230 volts?',
        `On single-phase AC, 13 A at 230 V gives ${watts(13)} W at power factor 1 or ${watts(13, 230, 0.8)} W at 0.8. The current and voltage alone tell you the apparent power.`,
      ],
      [
        'How do I calculate amps from watts and volts?',
        `For DC, divide watts by volts. For example, ${watts(5, 12)} W at 12 V DC gives 5 A. For single-phase AC, divide watts by voltage times power factor. For balanced three-phase AC, include √3 in the divisor and use line-to-line voltage.`,
      ],
      [
        'Why does the calculator show VA instead of watts?',
        'An AC voltage and current give apparent power in volt-amperes (VA). To find real power in watts, multiply VA by the power factor. Use a value from 0 to 1, and above zero for the reverse calculation.',
      ],
      [
        'Which voltage do I use for three-phase power?',
        'Use the line-to-line voltage and line current for a balanced load. Multiply them by √3 for VA, then apply the power factor to get watts. The calculation assumes the phases carry equal loads.',
      ],
    ],
    sources: [
      [
        'Schneider Electric · Real, reactive and apparent power',
        'https://www.electrical-installation.org/enwiki/Definition_of_reactive_power',
      ],
    ],
  },
};
