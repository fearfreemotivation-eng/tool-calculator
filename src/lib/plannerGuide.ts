import type { Guide } from './guides';
import type { Planner } from '../batch10Tools';
import type { ToolId } from '../config';
import { foodSources } from './foodPortions';
export const plannerPeers: Record<Planner, ToolId[]> = {
  rental: [],
  portion: ['jug', 'gramCups', 'ounce', 'pints'],
  rise: ['patio', 'angle', 'sqm', 'linear'],
  ukMpg: ['mpg', 'knots', 'yards'],
};
const sources = {
  rental: [
    [
      'MoneyHelper · Buy-to-let mortgages',
      'https://www.moneyhelper.org.uk/en/blog/buy-or-rent-a-home/buy-to-let-mortgages-explained',
    ],
    [
      'The Mortgage Works · Rental calculator',
      'https://www.themortgageworks.co.uk/intermediaries/calculators/rental-income-required-calculator',
    ],
    [
      'The Mortgage Works · Income criteria',
      'https://www.themortgageworks.co.uk/intermediaries/lending-criteria/income',
    ],
  ],
  portion: foodSources,
  rise: [
    [
      'MDN · Angle from two coordinates',
      'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/atan2',
    ],
    [
      'Weights and Measures Act 1985 · Schedule 1',
      'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1',
    ],
  ],
  ukMpg: [
    [
      'Weights and Measures Act 1985 · Schedule 1',
      'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1',
    ],
    [
      'NIST · Handbook 133, Appendix E',
      'https://www.nist.gov/system/files/documents/2023/02/10/2023%20NIST%20Handbook%20133.pdf#page=269',
    ],
    [
      'NIST · SI conversions',
      'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8',
    ],
  ],
};
const faq: Record<Planner, Guide['faq']> = {
  rental: [
    [
      'Can I get a buy-to-let mortgage with a 20% deposit?',
      'Some lenders may consider this. The property, rent, borrower and product all affect the decision.',
    ],
    [
      'How is rental income used to calculate borrowing?',
      'A lender may compare the annual rent with interest calculated at a stress rate. The coverage required varies.',
    ],
    [
      'What is the difference between LTV and ICR?',
      'LTV compares the loan with the property value. ICR compares rent with the interest used in the lender’s test.',
    ],
    [
      'Does rental income need to cover the mortgage?',
      'Lenders often require a margin over stressed interest. Your own budget should also cover repairs and gaps between tenants.',
    ],
    [
      'Can I use this calculator for an interest-only mortgage?',
      'Yes. Choose interest-only under Adjust assumptions. You still owe the capital at the end.',
    ],
    [
      'Does the calculator include stamp duty and other fees?',
      'No. Allow separately for purchase taxes, legal costs and mortgage fees. You can enter recurring expenses in the rent breakdown.',
    ],
  ],
  portion: [
    [
      'How much pasta should I cook per person?',
      'Try 75 g of dried pasta per adult as the main starch. Adjust for appetite and other dishes.',
    ],
    [
      'How much rice do I need for four people?',
      'For the long grain rice preset, allow 300 g dry for four adults at 75 g each.',
    ],
    [
      'How do I calculate portions for a large group?',
      'Multiply the amount for each person by the headcount, then multiply by the number of meals.',
    ],
    [
      'Should I measure rice before or after cooking?',
      'Weigh rice dry for the rice presets. Water absorbed during cooking changes its weight.',
    ],
    [
      'Can I calculate portions for children?',
      'Choose Custom portion and enter an amount that suits the children. Calculate different serving sizes separately.',
    ],
    [
      'How do I calculate how many packs to buy?',
      'Divide the total needed by the amount in each pack and round up to a whole pack.',
    ],
  ],
  rise: [
    [
      'How do I find the angle from rise and run?',
      'Divide the rise by the horizontal run and take the inverse tangent in degrees for a positive run.',
    ],
    ['What angle is a 1 in 10 slope?', 'About 5.71° above the horizontal.'],
    [
      'Is a 100% slope the same as 45 degrees?',
      'Yes. Equal positive rise and run make an angle of 45°.',
    ],
    [
      'What does a negative slope mean?',
      'Height falls as horizontal distance increases.',
    ],
    [
      'What happens when the run is zero?',
      'A non-zero rise forms a vertical line with no finite slope. Two zero measurements give no direction.',
    ],
    [
      'Can I calculate the rise if I know the angle?',
      'Yes. Multiply the horizontal run by the tangent of the angle for a non-vertical slope.',
    ],
  ],
  ukMpg: [
    [
      'How do I calculate MPG from miles and litres?',
      'Divide miles by litres and multiply by 4.54609 for UK MPG.',
    ],
    [
      'How many litres are in a UK gallon?',
      'An imperial gallon holds exactly 4.54609 litres.',
    ],
    [
      'Is UK MPG higher than US MPG?',
      'Yes, for the same journey with positive distance. The UK gallon holds more fuel.',
    ],
    [
      'How do I calculate MPG using odometer readings?',
      'Subtract the start reading from the end reading. Use the fuel consumed between those readings.',
    ],
    [
      'How many miles per litre is 40 MPG?',
      'About 8.80 miles per litre using UK gallons.',
    ],
    [
      'How do I calculate average MPG over several journeys?',
      'Add all the miles and all the litres separately. Divide total miles by total litres and multiply by 4.54609.',
    ],
  ],
};
export function plannerGuide(id: Planner): Guide {
  return {
    sections: [],
    furtherReading: [],
    faq: faq[id],
    sources: sources[id],
  };
}
