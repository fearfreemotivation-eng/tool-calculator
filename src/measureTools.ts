export const measureTools = {
  weight: {
    category: 'weight-mass',
    slug: 'kg-to-stone-and-pounds',
    name: 'kg to stones and pounds',
    keywords: 'kilos kilograms kilo lb lbs st stone',
    title: 'Kg to Stones and Pounds Calculator - UK Weight Chart',
    description:
      'Use the kg to stones and pounds calculator to convert kilos to UK weight units or go back to kg. Check the examples for 100, 260 and 280 lb.',
    h1: 'KG to Stone and Pounds Calculator',
    lead:
      'Read the result in two parts. For example, 70 kg is about 11 st 0.32 lb. The 0.32 is a fraction of a pound.',
    initial: 70,
    intro: 'Enter your weight in kg to see it in stone and pounds.',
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
      'Enter your height in centimetres as a single number. If you know your height in feet and inches, enter the two parts separately.',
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
      'Enter 10 degrees to see π/18 radians. Multiply that result by 18 to check that 180 degrees is a half turn, or π radians.',
    initial: 10,
    intro: 'See the exact angle in radians and its decimal value.',
  },
  area: {
    category: 'maths-geometry',
    slug: 'square-inches-calculator',
    name: 'Square inches calculator',
    keywords: 'area sq in in² rectangle circle triangle mm cm ft',
    title: 'Square Inches Calculator - How to Figure Out Area',
    description:
      'Figure out square inches for a rectangle, circle or triangle. Enter the measurements for one piece, then use the quantity to calculate the area of a batch.',
    h1: 'Square Inches Calculator',
    lead:
      'Measure one label and enter the number of identical labels on a sheet as the quantity. The total gives the area covered by the labels.',
    initial: 24,
    intro: 'Find the area of one piece or a whole batch.',
  },
} as const;
export type MeasureId = keyof typeof measureTools;
