export const measureTools = {
  weight: {
    category: 'weight-mass',
    slug: 'kg-to-stone-and-pounds',
    name: 'kg to stones and pounds',
    keywords: 'kilos kilograms kilo lb lbs st stone',
    title: 'KG to Stones and Pounds Calculator – UK Weight Chart',
    description:
      'Convert kg to stones and pounds instantly with our free calculator. Enter your weight to see it in stones, pounds and decimal stone.',
    h1: 'KG to Stone and Pounds Calculator',
    lead:
      'First convert kilograms to pounds. Each group of 14 pounds makes one stone.',
    initial: 70,
    intro: 'Enter your weight in kg to see it in stone and pounds.',
  },
  height: {
    category: 'length-height',
    slug: 'height-converter',
    name: 'Height converter',
    keywords: 'cm ft in feet inches centimetres metres m',
    title: 'Height Converter – CM to Feet and Inches',
    description:
      'How tall are you in feet and inches? Enter your height in cm to find out. You can also type a height like 5′10″ to see it in centimetres.',
    h1: 'Height Converter',
    lead:
      "Imagine you've measured your height and the tape measure reads 178 cm. How would you tell someone your height in feet and inches?",
    initial: 178,
    intro: 'Enter your height in centimetres or feet and inches to convert it instantly.',
  },
  angle: {
    category: 'maths-geometry',
    slug: 'degrees-to-radians',
    name: 'Degrees to radians',
    keywords: 'deg rad pi π degrees ° angles',
    title: 'Deg to Rad Converter – Exact π Values & Formula',
    description:
      'Convert degrees to radians instantly with our free calculator. See the exact answer in terms of π, its decimal value and the conversion formula.',
    h1: 'Degrees to Radians Converter',
    lead:
      'Imagine drawing a circle and marking its centre. The distance from the centre to the edge is called the radius.',
    initial: 10,
    intro: 'Enter an angle in degrees to get the answer in radians, both in terms of π and as a decimal.',
  },
  area: {
    category: 'maths-geometry',
    slug: 'square-inches-calculator',
    name: 'Square inches calculator',
    keywords: 'area sq in in² rectangle circle triangle mm cm ft',
    title: 'Square Inches Calculator – Area, Formula & Examples',
    description:
      'Need to figure out square inches? Choose a rectangle, circle or triangle and enter its measurements to calculate the area of one piece or several.',
    h1: 'Square Inches Calculator',
    lead:
      'Imagine you want to find out how much space a photo frame takes up on your wall.',
    initial: 24,
    intro: 'Choose a shape and enter its measurements to find the area in square inches.',
  },
} as const;
export type MeasureId = keyof typeof measureTools;
