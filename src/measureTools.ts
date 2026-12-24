export const measureTools = {
  weight: {
    category: 'weight-mass',
    slug: 'kg-to-stone-and-pounds',
    name: 'Kg to stones and pounds',
    keywords: 'kilos kilograms kilo lb lbs st stone',
    title: 'Kg to Stones and Pounds Calculator - UK Weight Chart',
    description:
      'Use the kg to stones and pounds calculator to convert kilos to UK weight units or go back to kg. Check the examples for 100, 260 and 280 lb.',
    h1: 'KG to Stone and Pounds Calculator',
    lead:
      'The kg to stones and pounds calculator does the conversion in two steps. For example, 280 lbs in stone comes to exactly 20 st because there are no pounds left over.',
    initial: 70,
    intro: 'Convert a weight in kilos to stones and pounds.',
  },
  height: {
    category: 'length-height',
    slug: 'height-converter',
    name: 'Height converter',
    keywords: 'cm ft in feet inches centimetres metres m',
    title: 'Height in cm - Convert Centimetres to Feet and Inches',
    description:
      'Enter your height in cm to see feet and inches or convert back to centimetres. Check total inches and see how to read a height such as 5 ft 10 in.',
    h1: 'Height Converter (cm to Feet and Inches)',
    lead:
      'If a form asks for height in cm, enter the whole measurement in one box. To put your height into inches first, count 12 inches for every foot.',
    initial: 178,
    intro: 'Check your height in feet, inches and centimetres.',
  },
  angle: {
    category: 'maths-geometry',
    slug: 'degrees-to-radians',
    name: 'Degrees to radians',
    keywords: 'deg rad pi π degrees ° angles',
    title: 'Deg to Rad Converter - Degrees to Radians with π',
    description:
      'Use the deg to rad converter to see a fraction of π and a decimal answer. Follow the degrees to radians formula for 10° or convert radians back to degrees.',
    h1: 'Degrees to Radians Converter',
    lead:
      'Converting 10 deg to rad gives π/18. You can check the degrees to radians formula by multiplying that answer by 18 to get a half turn, π radians.',
    initial: 10,
    intro: 'See the exact angle in radians and its decimal value.',
  },
  area: {
    category: 'maths-geometry',
    slug: 'square-inches-calculator',
    name: 'Square inches calculator',
    keywords: 'area sq in in² rectangle circle triangle mm cm ft',
    title: 'Figure Out Square Inches - Area Calculator for Shapes',
    description:
      'Figure out square inches for a rectangle, circle or triangle. Enter the measurements for one piece, then use the quantity to calculate the area of a batch.',
    h1: 'Square Inches Calculator',
    lead:
      'To figure out square inches for a batch of identical labels, measure one label. Use the number of labels per sheet as the quantity to calculate square inches per sheet.',
    initial: 24,
    intro: 'Find the area of one piece or a whole batch.',
  },
} as const;
export type MeasureId = keyof typeof measureTools;
