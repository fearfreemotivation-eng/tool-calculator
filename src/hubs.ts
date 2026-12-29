import type { categories } from './config';

interface Hub {
  title: string;
  description: string;
  intro?: string;
}

export const hubs: Record<keyof typeof categories, Hub> = {
  'finance-property': {
    title: 'Finance & Property Calculators | ProperSums',
    description: 'Explore buy-to-let mortgage estimates, compare repayment types and see how interest rates affect the monthly cost of a rental property.',
  },
  'motoring': {
    intro: 'Calculate your car’s fuel economy and compare UK MPG, US MPG and kilometres per litre.',
    title: 'Fuel Economy Converter - UK and US MPG to km/L',
    description: 'Compare UK and US miles per gallon with km/L and litres per 100 km. Check which gallon a car listing uses before comparing fuel economy figures.',
  },
  'speed-pressure': {
    title: 'Speed Converter - Knots, mph, km/h and m/s',
    description: 'Compare wind and travel speeds in knots, miles per hour, kilometres per hour and metres per second. Read a marine forecast in familiar road speed units.',
  },
  'digital-storage': {
    title: 'File Size Converters - Bytes, MB, MiB, GB and TB',
    description: 'Check a file against an upload limit in MB or MiB, turn a limit into bytes or convert drive capacity from gigabytes to terabytes on the same scale.',
  },
  'date-time': {
    title: 'UK Date and Time Calculators - Birthdays and Countdowns',
    description: 'Count down in UK time, check a birth year, find a half birthday or work out exam extra time. Convert a civil date to the Hebrew calendar and back.',
  },
  'electrical': {
    title: 'Electrical Power Calculator - Amps, Watts and Volts',
    description: 'Work out power in watts or current in amps. Choose DC, single-phase AC or balanced three-phase AC and check how voltage and power factor affect the answer.',
  },
  'weight-mass': {
    title: 'UK Weight Converters - Stone, Pounds, Kilograms and Ounces',
    description: 'Convert UK stone and pounds to kilograms, compare ounces with grams or estimate the weight of milk, oil and water from the volume in litres.',
  },
  'kitchen-cooking': {
    intro: 'Convert recipe measurements, work out portion sizes and find out how much of each ingredient you need.',
    title: 'Kitchen Converters - Grams, Cups, Pints and Millilitres',
    description: 'Measure ingredients by weight or volume, compare UK and US liquid measures, check cup sizes and estimate how long water will take to freeze in a tray.',
  },
  'length-height': {
    intro: 'Convert heights and distances or calculate the total length needed for your project.',
    title: 'Length and Height Calculators - cm, Feet and Inches',
    description: 'Convert height between centimetres and feet and inches. Add lengths of fencing, skirting or trim, deduct openings and estimate how many boards to order.',
  },
  'maths-geometry': {
    intro: 'Calculate areas, measure slopes and convert angles using simple everyday measurements.',
    title: 'Maths and Geometry - Area, Angles and Patio Slope',
    description: 'Calculate square inches for cut pieces, convert degrees to radians with an exact multiple of π or find the drop and edge levels for a sloping patio.',
  },
  'temperature': {
    title: 'Temperature Converter - Fahrenheit, Kelvin and Celsius',
    description: 'Convert a Fahrenheit reading to kelvin or back again. See Celsius alongside the answer and compare freezing, boiling and absolute zero on all three scales.',
  },
};
