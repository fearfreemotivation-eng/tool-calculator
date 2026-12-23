import type { MeasureId } from '../measureTools';
import { nist, type Guide } from './guides';
import { kgPerLb, pounds } from './convert';
import { decimal } from './measure';
import { mixedWeight } from './weight';
import { cmPerInch, feetInches, height } from './height';
import { degrees, radians } from './angle';
import { lengths, squareInches } from './area';
import { initialEntry } from './readings';
const tall = decimal(feetInches(5, 10) * cmPerInch);
const heightReading = height(initialEntry('height'));

const bodyWeight = (kg: number) => mixedWeight(kg / kgPerLb);
export const measureGuides: Record<MeasureId, Guide> = {
  weight: {
    formula: 'Pounds = kilograms ÷ ' + kgPerLb,
    sections: [
      [
        'From kilos to stones and pounds',
        'Count one stone for each full group of 14 lb. The pounds left over go after the stone figure.',
      ],
      [
        'Body weights in stones and pounds',
        'The second column shows the remaining pounds to two decimal places.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            '65 kg in stones and pounds',
            'If your scales read 65 kg, your weight is about ' +
              bodyWeight(65) +
              '.',
          ],
          [
            '80 kg in stones and pounds',
            'At 80 kg, you have 12 full groups of 14 lb. That gives about ' +
              bodyWeight(80) +
              '.',
          ],
        ],
      },
      {
        heading: 'Back to kilograms',
        paragraphs: [
          'Multiply the stone figure by 14, add the spare pounds and multiply the total by ' +
            kgPerLb +
            '. Keep the pounds separate from the stone figure when you enter them.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Mixing stone and pounds in one box',
            'Choose Stones and pounds and enter each number in its own field, with 0 in pounds for an exact stone.',
          ],
          [
            'Entering decimal stone as stone and pounds',
            'Decimal digits represent a fraction of a unit, not extra pounds.',
          ],
        ],
      },
    ],
    faq: [
      [
        'What is 70 kg in stones and pounds?',
        '70 kg is about ' + bodyWeight(70) + '.',
      ],
      [
        'What is 280 lb in stone?',
        '280 lb makes 20 full groups of 14 lb, so the result is ' +
          mixedWeight(280) +
          '.',
      ],
      [
        'How do I convert 260 pounds to stone?',
        '18 stone accounts for ' +
          pounds(18, 0) +
          ' lb. The remaining ' +
          (260 - pounds(18, 0)) +
          ' lb brings the reading to ' +
          mixedWeight(260) +
          '.',
      ],
      [
        'What is 100 lb in stone and pounds?',
        'A weight of 100 lb comes to ' + mixedWeight(100) + '.',
      ],
      [
        'How do I convert lbs to stone?',
        'Choose Pounds (lb) and enter the full weight. Each set of 14 pounds counts as one stone.',
      ],
      [
        'How do I convert stones and pounds to kilos?',
        'Choose Stones and pounds, then enter the two numbers separately. Use zero in the pounds field for an exact number of stone.',
      ],
    ],
    sources: [nist],
  },
  height: {
    formula: 'Centimetres = (feet × 12 + inches) × ' + cmPerInch,
    sections: [
      [
        'Height in centimetres',
        'Measure barefoot with your back against a wall.',
      ],
      [
        'Height comparison',
        'Read across to find the total inches and the equivalent in centimetres.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            '5 ft 10 in in centimetres',
            'A height of 5 ft 10 in is ' +
              feetInches(5, 10) +
              ' inches, so 5 ft 10 in = ' +
              tall +
              ' cm.',
          ],
          [
            '178 cm in whole inches',
            'If a form asks for whole inches, round ' +
              decimal(178 / cmPerInch) +
              ' in to ' +
              decimal(178 / cmPerInch, 0) +
              ' in for a height of 178 cm.',
          ],
        ],
      },
      {
        heading: 'From centimetres to feet',
        paragraphs: [
          'Divide the centimetres by ' +
            cmPerInch +
            ' to get inches. Count each full set of 12 inches as a foot. Round only once, at the end.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Treating 5.10 ft as 5 ft 10 in',
            '5.10 ft is ' +
              decimal(5.1 * 12 * cmPerInch, 3) +
              ' cm, while 5 ft 10 in is ' +
              tall +
              ' cm. Choose Feet and inches for separate fields.',
          ],
          [
            'Entering 12 inches or more',
            'In Feet and inches mode, inches must be under 12. Add 1 to feet and enter the remainder in inches.',
          ],
        ],
      },
    ],
    faq: [
      [
        'What is 5 ft 10 in in centimetres?',
        'It’s exactly ' + tall + ' centimetres.',
      ],
      [
        'How do I convert my height into inches?',
        'Multiply your height in feet by 12 and add the inches. If you measured in centimetres, divide by ' +
          cmPerInch +
          '.',
      ],
      [
        'What is 178 cm in feet and inches?',
        '178 cm is about ' + heightReading.main + '.',
      ],
      [
        'How do I convert height to centimetres?',
        'Multiply total inches by ' +
          cmPerInch +
          ', or multiply metres by 100.',
      ],
      [
        'Is 5.10 ft the same as 5 ft 10 in?',
        'No. The .10 in 5.10 ft means a tenth of a foot. That makes ' +
          decimal(5.1 * 12 * cmPerInch, 3) +
          ' cm, while 5 ft 10 in is ' +
          tall +
          ' cm.',
      ],
      [
        'How are inches rounded?',
        'The result shows up to two decimal places. If the inches round to 12, the calculator adds a foot and shows zero inches.',
      ],
    ],
    sources: [nist],
  },
  angle: {
    formula: 'rad = degrees × π ÷ 180',
    sections: [
      [
        'Degrees to radians',
        'Reduce the fraction before multiplying by π to keep the answer exact.',
      ],
      [
        'Common angles',
        'The last column rounds radians to six decimal places.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [10, -45, 450].map((n) => {
          const { exact, value } = radians(String(n));
          return [
            decimal(n) + '° in radians',
            decimal(n) + '° = ' + exact + ' rad, about ' + value + ' rad.',
          ];
        }),
      },
      {
        heading: 'Radians to degrees',
        paragraphs: [
          'Multiply by 180 and divide by π. Use Swap to enter a decimal or a fraction such as pi/2.',
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Typing degrees in radians mode',
            'Check the selected input unit before typing. Use Swap to switch between degrees and radians.',
          ],
          [
            'Using zero as a denominator',
            'Fractions such as π/0 are rejected. Enter a non-zero number below the slash.',
          ],
        ],
      },
    ],
    faq: [
      [
        'What is 10 degrees in radians in terms of π?',
        '10° is ' +
          radians('10').exact +
          ' radians because 10 and 180 share a factor of 10.',
      ],
      [
        'What is the degrees to radians formula?',
        'Multiply the angle in degrees by π and divide by 180.',
      ],
      [
        'Why does the formula use 180?',
        'A half turn measures 180° or π radians. Dividing by 180 gives the fraction of a half turn.',
      ],
      [
        'How are negative angles handled?',
        'The sign stays the same. A turn of −45° is ' +
          radians('-45').exact +
          ' radians.',
      ],
      [
        'Can it show exact π values?',
        'Yes. For 100°, the exact result is ' +
          radians('100').exact +
          ' radians. Changing the decimal places leaves the fraction intact.',
      ],
      [
        'How do I convert π/2 back to degrees?',
        'Choose Radians and enter π/2. The two factors of π cancel, leaving ' +
          degrees('π/2') +
          '°.',
      ],
    ],
    sources: [nist],
  },
  area: {
    formula: 'Area = length × width',
    sections: [
      [
        'Area in square inches',
        'Convert both sides to inches first. For a triangle, measure the height at right angles to the base.',
      ],
      [
        'Rectangle sizes',
        'Both dimensions are in inches. The area is for one piece.',
        0,
      ],
    ],
    furtherReading: [
      {
        heading: 'Worked examples',
        topics: [
          [
            'A 24 × 12 in panel',
            'A 24 × 12 in panel covers ' +
              decimal(squareInches('rectangle', 24, 12)) +
              ' in².',
          ],
          [
            'A 600 × 300 mm tile',
            'A 600 × 300 mm tile covers about ' +
              decimal(
                squareInches('rectangle', 600 * lengths.mm, 300 * lengths.mm),
                2,
                true,
              ) +
              ' in².',
          ],
          [
            'A 12 in diameter circle',
            'A round top with a 12 in diameter covers about ' +
              decimal(squareInches('circle', 12, 0), 2, true) +
              ' in².',
          ],
        ],
      },
      {
        heading: 'Common mistakes',
        topics: [
          [
            'Mixing units without changing the selector',
            'Pick mm, cm, in, ft or yd beside each dimension so both sides convert to inches accurately.',
          ],
          [
            'Using slant height for a triangle',
            'Measure the triangle’s height at right angles to the base, not along the sloped side.',
          ],
        ],
      },
    ],
    faq: [
      [
        'How do I calculate square inches?',
        'For a rectangular piece, multiply its length in inches by its width in inches.',
      ],
      [
        'How do I calculate square inches for a circle?',
        'Halve the diameter to find the radius in inches. Square the radius and multiply by π.',
      ],
      [
        'How do I work out square inches from mm?',
        'Divide each measurement in millimetres by ' +
          decimal(1 / lengths.mm) +
          ' before calculating the area, or choose mm beside each field.',
      ],
      [
        'How many square inches are in a square foot?',
        'A square foot measures 12 inches on each side, giving ' +
          squareInches('rectangle', 12, 12) +
          ' square inches.',
      ],
      [
        'How do I total several pieces?',
        'Enter the number of identical pieces in Quantity. For different sizes, calculate each group separately and add the totals.',
      ],
      [
        'What is the difference between inches and square inches?',
        'Inches measure length. Square inches measure how much surface a shape covers.',
      ],
    ],
    sources: [
      [
        'NASA Glenn · Area of common shapes',
        'https://www.grc.nasa.gov/www/k-12/airplane/area.html',
      ],
      nist,
    ],
  },
};
