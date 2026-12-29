export const batch10Tools = {
  rental: {
    category: 'finance-property',
    slug: 'buy-to-rent-mortgage-calculator',
    title: 'Buy to Rent Mortgage Calculator – How Much Can I Borrow?',
    h1: 'Buy to Let Mortgage Calculator',
    intro:
      'Enter your expected monthly rent to estimate how much you could borrow.',
    description:
      'Buy to let mortgage calculator to estimate how much you could borrow, the deposit you may need and your monthly payments based on rental income and property details.',
    name: 'Buy to let mortgage calculator',
    keywords:
      'buy to rent mortgage calculator rental income landlord deposit LTV ICR interest only repayment property',
  },
  portion: {
    category: 'kitchen-cooking',
    slug: 'portion-size-calculator',
    title: 'Portion Calculator – How Much Food Do You Need?',
    h1: 'Portion Size Calculator',
    intro: 'Choose what you’re cooking and how many people you’re feeding.',
    description:
      'Portion calculator for everyday meals. Choose what you’re cooking and how many people you’re feeding to find out exactly how much food to prepare.',
    name: 'Portion size calculator',
    keywords:
      'portion calculator portions calculator food portions pasta rice food planner servings',
  },
  rise: {
    category: 'maths-geometry',
    slug: 'rise-over-run-calculator',
    title: 'Rise Over Run Calculator – Find Slope & Angle in Degrees',
    h1: 'Rise Over Run Calculator',
    intro:
      'Enter the vertical rise and horizontal run to see how steep the slope is.',
    description:
      'Rise over run calculator to find the slope and angle in degrees. Enter your measurements to instantly see the percentage gradient and slope ratio.',
    name: 'Rise over run calculator',
    keywords:
      'rise run calculator rise over run calc run rise calculator rise run angle calculator rise over run to degrees gradient slope',
  },
  ukMpg: {
    category: 'motoring',
    slug: 'mpg-uk-to-us',
    title: 'UK MPG Calculator – Work Out Your Car’s Fuel Economy',
    h1: 'UK MPG Calculator',
    intro: 'Enter the miles you’ve driven and the litres of fuel you’ve used.',
    description:
      'UK MPG calculator – Calculate your car’s miles per gallon instantly using the distance travelled in miles and fuel used in litres.',
    name: 'UK MPG calculator',
    keywords:
      'uk mpg calculator mpg uk calculator work out mpg uk us mpg to uk mpg fuel economy litres miles per gallon',
  },
} as const;
export type Planner = keyof typeof batch10Tools;
export const isPlanner = (id: string): id is Planner =>
  Object.hasOwn(batch10Tools, id);
