import type { BatchId } from '../batch9Tools';
import type { Guide } from './guides';
import type { ToolId } from '../config';
import { areaChart } from './space';
import { chart } from './unitMath';
export const peers: Record<BatchId, ToolId[]> = {
  sqm: ['area', 'linear', 'patio', 'yards'],
  tons: ['tonnes', 'pounds', 'weight', 'ounce'],
  tonnes: ['tons', 'pounds', 'ounce'],
  yards: ['linear', 'height', 'sqm'],
};
const faqs: Record<BatchId, Guide['faq']> = {
  sqm: [
    [
      'How do I calculate square metres from centimetres?',
      'Multiply the two measurements in centimetres and divide by 10,000.',
    ],
    [
      'How many square metres is a 4 by 5 metre room?',
      'The room covers 20 m².',
    ],
    [
      'How many square feet are in a square metre?',
      'One square metre covers about 10.7639 square feet.',
    ],
    [
      'How do I calculate square metres for flooring?',
      'Measure each part of the floor separately, add the areas and allow for cuts if needed.',
    ],
    [
      'Can I calculate square metres for a wall?',
      'Yes. Multiply the width by the height and subtract any doors or windows.',
    ],
    [
      'What is the difference between metres and square metres?',
      'Metres measure length. Square metres measure the surface covered.',
    ],
  ],
  tons: [
    [
      'How many kilograms are in half a tonne?',
      'Half a metric tonne weighs 500 kg.',
    ],
    [
      'How much is 5 tons in kg?',
      'Five metric tonnes weigh 5,000 kg. Five UK long tons weigh about 5,080.23 kg and five US short tons about 4,535.92 kg.',
    ],
    [
      'How many kilograms are in 10 tonnes?',
      'Ten metric tonnes weigh 10,000 kg.',
    ],
    [
      'How many kg are in a British ton?',
      'A British long ton weighs exactly 1,016.0469088 kg.',
    ],
    [
      'How many kilograms are in a US ton?',
      'A US short ton weighs exactly 907.18474 kg.',
    ],
    [
      'How do I convert kilograms back to tonnes?',
      'Divide the kilograms by 1,000 to get metric tonnes.',
    ],
  ],
  tonnes: [
    [
      'What is a standard ton?',
      'In the US this often means a short ton. Check which definition the supplier uses before converting.',
    ],
    [
      'Is a metric tonne heavier than a US ton?',
      'Yes. A metric tonne weighs about 92.82 kg more than a US short ton.',
    ],
    [
      'How many US tons are in 10 metric tonnes?',
      'Ten metric tonnes equal about 11.0231 US short tons.',
    ],
    [
      'How much is 100 metric tonnes in UK tons?',
      'One hundred metric tonnes equal about 98.4207 UK long tons.',
    ],
    [
      'Why are British and American tons different?',
      'The British long ton contains 2,240 pounds and the US short ton contains 2,000 pounds.',
    ],
    [
      'How do I convert US tons back to metric tonnes?',
      'Multiply the number of US short tons by 0.90718474.',
    ],
  ],
  yards: [
    [
      'How many metres are in a yard?',
      'A yard measures exactly 0.9144 metres.',
    ],
    ['How many yards are in 10 metres?', 'Ten metres is about 10.9361 yards.'],
    [
      'How many yards are in 50 metres?',
      'Fifty metres is about 54.6807 yards.',
    ],
    [
      'Is 100 metres the same as 100 yards?',
      'No. The two distances differ by 8.56 metres.',
    ],
    [
      'How many metres are in 1,760 yards?',
      'The distance is exactly 1,609.344 metres, or one mile.',
    ],
    [
      'How do I convert yards back to metres?',
      'Multiply the distance in yards by 0.9144.',
    ],
  ],
};
export function initialChart(id: BatchId) {
  return id === 'sqm' ? areaChart() : chart(id);
}
export function batchGuide(id: BatchId): Guide {
  return {
    sections: [
      [
        initialChart(id).title,
        id === 'sqm'
          ? 'Dimensions are in metres for one shape.'
          : 'The highlighted row matches the input before rounding.',
        0,
      ],
    ],
    furtherReading: [],
    faq: faqs[id],
    sources: [
      [
        'UK Weights and Measures Act 1985 · Schedule 1',
        'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1',
      ],
      [
        'NIST Guide to the SI · Conversion factors',
        'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8',
      ],
    ],
  };
}
