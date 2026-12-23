export const measureTools = {
  weight: {
    category: 'weight-mass',
    slug: 'kg-to-stone-and-pounds',
    name: 'Kg to stones and pounds',
    keywords: 'kilos kilograms kilo lb lbs st stone',
    title: 'Kg to Stones and Pounds Calculator UK (kg to st lb)',
    description:
      'Convert kg to stones and pounds or enter st and lb to get kilos. Check 70 kg, 100 lb, 260 lb and 280 lb with UK weight results.',
    h1: 'Kg to Stones and Pounds Calculator',
    initial: 70,
    intro: 'Convert a weight in kilos to stones and pounds.',
  },
  height: {
    category: 'length-height',
    slug: 'height-converter',
    name: 'Height converter',
    keywords: 'cm ft in feet inches centimetres metres m',
    title: 'Height Converter UK: Feet and Inches to cm',
    description:
      'Find your height in centimetres, feet and inches, metres or total inches. Enter 5 ft 10 in or 178 cm and compare exact and rounded results.',
    h1: 'Height Converter in cm, Feet and Inches',
    initial: 178,
    intro: 'Check your height in feet, inches and centimetres.',
  },
  angle: {
    category: 'maths-geometry',
    slug: 'degrees-to-radians',
    name: 'Degrees to radians',
    keywords: 'deg rad pi π degrees ° angles',
    title: 'Deg to Rad Converter (Degrees to Radians) with π',
    description:
      'Convert degrees to radians in exact multiples of π and decimals. See why 10° equals π/18, check common angles or switch from radians to degrees.',
    h1: 'Deg to Rad Converter (Degrees to Radians)',
    initial: 10,
    intro: 'See the exact angle in radians and its decimal value.',
  },
  area: {
    category: 'maths-geometry',
    slug: 'square-inches-calculator',
    name: 'Square inches calculator',
    keywords: 'area sq in in² rectangle circle triangle mm cm ft',
    title: 'Square Inches Calculator: How to Calculate Area',
    description:
      'Calculate square inches from length and width, a circle diameter or a triangle. Use mm, cm, inches or feet and see the area per piece and total.',
    h1: 'Square Inches Calculator',
    initial: 24,
    intro: 'Find the area of one piece or a whole batch.',
  },
} as const;
export type MeasureId = keyof typeof measureTools;
