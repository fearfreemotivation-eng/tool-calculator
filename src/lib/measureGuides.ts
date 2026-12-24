import type { MeasureId } from '../measureTools';
import { nist, type Guide } from './guides';
import { fmt, kgPerLb, lbPerStone, pounds } from './convert';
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
        ],
      },
    ],
    faq: [
      [
        'How do I convert kg to stone and pounds?',
        `Divide the weight in kg by ${kgPerLb} to get pounds. Count one stone for every ${lbPerStone} lb and keep the remaining pounds. For example, 80 kg is about ${fmt(80 / kgPerLb)} lb, or ${bodyWeight(80)}.`,
      ],
      [
        'What is 70 kg in stone and pounds?',
        `70 kg is about ${bodyWeight(70)}. The figure after st is the weight left after counting whole stones. It can include a fraction of a pound.`,
      ],
      [
        'How do I convert kg to stones and pounds in Excel?',
        `With kg in A1, enter =A1/${kgPerLb} in B1 to get total pounds. Use =INT(B1/${lbPerStone}) in C1 for whole stones and =MOD(B1,${lbPerStone}) in D1 for the pounds left over.`,
      ],
      [
        'What is 260 lb in stone and pounds?',
        `260 lb gives ${mixedWeight(260)}, while 280 lb gives exactly ${mixedWeight(280)}. Select Pounds (lb) to enter your weight directly in pounds.`,
      ],
      [
        'How do I convert stone and pounds back to kg?',
        `Select Stones and pounds and fill in both boxes. For ${mixedWeight(pounds(7, 2))}, enter 7 and 2 separately. Use whole stones and less than 14 lb, entering zero pounds for an exact stone reading.`,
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
        'How do I convert feet and inches to cm?',
        `Multiply the feet by 12, add the remaining inches and multiply the total by ${cmPerInch}. For example, 5 ft 10 in is ${tall} cm. Enter the feet and inches separately.`,
      ],
      [
        'How do I convert cm to feet and inches?',
        `Divide the centimetres by ${cmPerInch} to get inches. Count every 12 inches as a foot and keep the inches left over. For example, 178 cm is about ${heightReading.main}.`,
      ],
      [
        'Is 5.10 feet the same as 5 feet 10 inches?',
        `No. In decimal feet, 5.10 means five feet plus a tenth of a foot. That gives ${decimal(5.1 * 12 * cmPerInch, 3)} cm. Use the feet and inches fields if the 10 stands for ten inches.`,
      ],
      [
        'How do I round my height to the nearest inch?',
        'Round the inches to the nearest whole number. If you get 12, add a foot and use zero inches. The converter shows up to two decimal places for inches and carries a rounded 12 into the feet.',
      ],
      [
        'How do I convert metres to centimetres?',
        'Multiply the height in metres by 100. You can also select metres and enter your height directly. Use a height greater than zero.',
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
        'How do I convert degrees to radians?',
        `Multiply the angle in degrees by π and divide by ${degrees('π')}. For example, 10° gives ${radians('10').exact} radians and 100° gives ${radians('100').exact} radians. A half turn measures 180° or π radians.`,
      ],
      [
        'How many radians are in 90 degrees?',
        `90° is exactly ${radians('90').exact} radians, or about ${radians('90').value} radians. Changing the decimal places only affects the rounded value. The fraction stays the same.`,
      ],
      [
        'How do I convert radians to degrees?',
        `Multiply the angle in radians by ${degrees('π')} and divide by π. If the angle already contains π, you can cancel it out. For example, π/3 radians gives ${degrees('π')} ÷ 3 = ${degrees('π/3')}°.`,
      ],
      [
        'How do I convert degrees to radians in Excel?',
        `Enter =RADIANS(A1) in a blank cell, with the angle in degrees in A1. For example, if A1 contains 90, Excel returns about ${radians('90').value} radians. Fill the formula down to convert a column of angles.`,
      ],
      [
        'Can I convert negative degrees to radians?',
        'Yes. The converter keeps the sign and the number of turns. For example, −45° gives −π/4 radians. It won’t reduce an angle to fit within a single revolution.',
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
        `Measure the length and width, then multiply the two readings in inches. The result is in square inches. If you measured in millimetres, choose mm for each side or divide each length by ${10 * cmPerInch} first.`,
      ],
      [
        'How do I convert square inches to square feet?',
        `Divide the area in square inches by ${lengths.ft ** 2}. For example, a panel covering 360 square inches covers ${360 / lengths.ft ** 2} square feet. You only need to divide once because the conversion factor already accounts for both dimensions.`,
      ],
      [
        'How many square inches are in a square metre?',
        `One square metre is about ${fmt(lengths.m ** 2)} square inches. A square measuring a metre on each side has sides of about ${fmt(lengths.m, 4)} inches. Square the unrounded length to get the area.`,
      ],
      [
        'How do I calculate the square inches of a circle?',
        'Choose Circle and enter the distance across the centre. To check by hand, halve the diameter in inches, square that radius and multiply by π. Using the diameter as the radius would quadruple the area.',
      ],
      [
        'How do I add up the area of several pieces?',
        'Use Quantity for pieces of the same shape and size. If the order includes several sizes, calculate each group separately and add the areas. Adding the lengths alone won’t give the total surface area.',
      ],
    ],
    sources: [
      [
        'NASA Glenn · Area of common shapes',
        'https://www.grc.nasa.gov/www/K-12/airplane/area.html',
      ],
      nist,
    ],
  },
};
