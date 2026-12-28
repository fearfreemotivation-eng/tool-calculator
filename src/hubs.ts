import type { categories } from './config';

interface Hub {
  title: string;
  description: string;
  heading: string;
  paragraphs: string[];
}

export const hubs: Record<keyof typeof categories, Hub> = {
  'finance-property': {
    title: 'Finance & Property Calculators | ProperSums',
    description: 'Explore buy-to-let mortgage estimates, compare repayment types and see how interest rates affect the monthly cost of a rental property.',
    heading: 'Planning a rental property purchase',
    paragraphs: [
      'Start with the monthly rent you expect to receive. A lender may check whether it covers the interest at a higher rate than the one you expect to pay. The property value can also limit the size of the loan.',
      'Try changing the deposit or interest rate to see how the monthly payment changes. Allow for expenses such as insurance, repairs and months without a tenant. The figures are planning estimates. A lender will check your circumstances before making an offer.',
    ],
  },
  'motoring': {
    title: 'Fuel Economy Converter - UK and US MPG to km/L',
    description: 'Compare UK and US miles per gallon with km/L and litres per 100 km. Check which gallon a car listing uses before comparing fuel economy figures.',
    heading: 'Reading a car listing',
    paragraphs: [
      'A car advertised at 40 mpg in Britain covers fewer miles per litre than one rated at 40 mpg in the US. The American gallon holds less fuel. Choose the gallon used in the advert, even if you plan to drive the car elsewhere.',
      'For a comparison with a European brochure, read the litres per 100 km figure. A lower number means the car uses less fuel over the same distance.',
    ],
  },
  'speed-pressure': {
    title: 'Speed Converter - Knots, mph, km/h and m/s',
    description: 'Compare wind and travel speeds in knots, miles per hour, kilometres per hour and metres per second. Read a marine forecast in familiar road speed units.',
    heading: 'Reading wind speeds',
    paragraphs: [
      'A coastal forecast might give a steady wind of 15 knots and gusts of 25 knots. Enter each speed separately if you want both figures in mph. Keep the labels with your answers so you can tell the sustained wind from the gusts.',
      'If another forecast uses metres per second, read the m/s figure alongside the result. Check that both forecasts cover the same place and time before comparing them.',
    ],
  },
  'digital-storage': {
    title: 'File Size Converters - Bytes, MB, MiB, GB and TB',
    description: 'Check a file against an upload limit in MB or MiB, turn a limit into bytes or convert drive capacity from gigabytes to terabytes on the same scale.',
    heading: 'Checking an upload limit',
    paragraphs: [
      'Open the file properties and look for a size in bytes. A rounded figure such as 5 MB can hide a few extra bytes, enough to put the file over a limit. Convert the limit to bytes and compare the two whole numbers.',
      'For a larger job, such as moving a photo archive to a new drive, start with the total size of the folder. Keep GB and TB together, or use GiB and TiB throughout.',
    ],
  },
  'date-time': {
    title: 'UK Date and Time Calculators - Birthdays and Countdowns',
    description: 'Count down in UK time, check a birth year, find a half birthday or work out exam extra time. Convert a civil date to the Hebrew calendar and back.',
    heading: 'Choosing a date or a duration',
    paragraphs: [
      'If you want to know how many sleeps are left before a trip, use the calendar day count. For a departure at a particular hour, set the time too. A weekend when the clocks change can be an hour longer or shorter than you expect.',
      'For an exam, start with the paper length and the percentage your centre has approved. The finish time depends on when you start writing.',
    ],
  },
  'electrical': {
    title: 'Electrical Power Calculator - Amps, Watts and Volts',
    description: 'Work out power in watts or current in amps. Choose DC, single-phase AC or balanced three-phase AC and check how voltage and power factor affect the answer.',
    heading: 'Reading an equipment label',
    paragraphs: [
      'Look for the voltage and current on the same line of the label. A charger may list several pairs of figures for different output settings. Pick one pair at a time. Mixing the highest voltage with the highest current can give a power figure the label never specifies.',
      'For AC, check the phase and power factor before comparing your result with the rated watts. Keep the input and output readings separate.',
    ],
  },
  'weight-mass': {
    title: 'UK Weight Converters - Stone, Pounds, Kilograms and Ounces',
    description: 'Convert UK stone and pounds to kilograms, compare ounces with grams or estimate the weight of milk, oil and water from the volume in litres.',
    heading: 'Reading a weight correctly',
    paragraphs: [
      'On a scale marked in stone and pounds, the number after the stone reading tells you how many extra pounds to count. A reading of 10 st 7 lb sits halfway between 10 and 11 stone. On a decimal scale the same weight reads 10.5 st.',
      'For a bottle marked in litres, look for the name of the liquid first. A litre of olive oil weighs less than a litre of water.',
    ],
  },
  'kitchen-cooking': {
    title: 'Kitchen Converters - Grams, Cups, Pints and Millilitres',
    description: 'Measure ingredients by weight or volume, compare UK and US liquid measures, check cup sizes and estimate how long water will take to freeze in a tray.',
    heading: 'Matching a recipe to your equipment',
    paragraphs: [
      'Start with the unit in the recipe and check the markings on your jug or scales. If the recipe gives grams and you have measuring cups, choose the ingredient and the cup size. A cup of flour and a cup of sugar can weigh quite different amounts.',
      'For ice cubes, measure the water you pour into one compartment. Enter the number of compartments separately so the calculator can work out how much water the tray holds.',
    ],
  },
  'length-height': {
    title: 'Length and Height Calculators - cm, Feet and Inches',
    description: 'Convert height between centimetres and feet and inches. Add lengths of fencing, skirting or trim, deduct openings and estimate how many boards to order.',
    heading: 'Measuring a person or a room',
    paragraphs: [
      'For height, stand against a wall and mark where the top of your head meets it. Measure from the floor to the mark. Keep any fraction of an inch until you have the result in centimetres.',
      'For a room, write down the length of each wall and the width of any doorways. When ordering skirting, check the lengths available from the supplier. A short offcut may be too small to use on the next wall.',
    ],
  },
  'maths-geometry': {
    title: 'Maths and Geometry - Area, Angles and Patio Slope',
    description: 'Calculate square inches for cut pieces, convert degrees to radians with an exact multiple of π or find the drop and edge levels for a sloping patio.',
    heading: 'Picking the right dimensions',
    paragraphs: [
      'To work out how much material a shape covers, start with its area. A triangle needs a base and a height measured at right angles to it. For a batch of matching pieces, measure one and enter the quantity.',
      'For a patio, the distance across the ground and the change in level describe the slope. If a separate calculation calls for the angle in radians, take the degree reading to the angle converter.',
    ],
  },
  'temperature': {
    title: 'Temperature Converter - Fahrenheit, Kelvin and Celsius',
    description: 'Convert a Fahrenheit reading to kelvin or back again. See Celsius alongside the answer and compare freezing, boiling and absolute zero on all three scales.',
    heading: 'Reading the temperature scale',
    paragraphs: [
      'Look for the symbol beside the number. An American thermometer might read 32 °F on a frosty morning. The same temperature is 0 °C or 273.15 K. A kelvin reading uses a capital K without a degree sign.',
      'If you are comparing two readings, convert each one before finding the difference. A rise of 1 °C equals a rise of 1 K, even though the two scales start at different temperatures.',
    ],
  },
};
