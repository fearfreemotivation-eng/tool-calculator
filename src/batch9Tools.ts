export const batch9Tools = {
  sqm: {
    category: 'maths-geometry',
    slug: 'square-metres-calculator',
    title: 'Square Meter Calculator – Find Your Total Area in m²',
    h1: 'Square Metres Calculator',
    description:
      'How many square metres do you need? Enter the length and width of your space to calculate the total area and estimate your material cost in seconds.',
    intro: 'Enter your measurements to find out how much space you have.',
    name: 'Square metres calculator',
    keywords:
      'square meter calculator calculate square meters sq m m2 area floor room patio wall cost',
  },
  tons: {
    category: 'weight-mass',
    slug: 'tons-to-kg',
    title: 'Tons to kg Calculator – How Heavy Is a Ton?',
    h1: 'Tons to Kilograms Converter',
    description:
      'Convert tons to kg instantly with our free calculator. One metric tonne equals 1,000 kg. Enter any weight to see the result for metric, UK and US tons.',
    intro: 'Enter the number of tons to get your answer in kilograms.',
    name: 'Tons to kg',
    keywords:
      'ton to kilograms metric tonne long short tons to kilograms ton to kg calculator',
  },
  tonnes: {
    category: 'weight-mass',
    slug: 'metric-tonnes-to-tons',
    title: 'Metric Tonnes to Tons – Instant Weight Converter',
    h1: 'Metric Tonnes to Tons Calculator',
    description:
      'How many tons are in a metric tonne? Enter your weight to instantly see the equivalent in British and American tons, with both results side by side.',
    intro:
      'See how much your weight in metric tonnes equals in UK and US tons.',
    name: 'Metric tonnes to tons',
    keywords:
      'metric to tons metric ton to standard ton metric tons to tonnes metric ton to US ton converter',
  },
  yards: {
    category: 'length-height',
    slug: 'metres-to-yards',
    title: 'Metre to Yard Converter – Instant Results & Chart',
    h1: 'Metres to Yards Calculator',
    description:
      'Convert metres to yards instantly with our free calculator. Enter any distance to see its equivalent in yards or use the handy conversion chart.',
    intro: 'Enter a distance in metres to find its length in yards.',
    name: 'Metres to yards',
    keywords: 'metre to yard meters to yards m to yd mtr yard',
  },
} as const;
export type BatchId = keyof typeof batch9Tools;
export const isBatch = (id: string): id is BatchId =>
  Object.hasOwn(batch9Tools, id);
