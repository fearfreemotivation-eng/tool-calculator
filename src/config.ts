import {newTools} from './newTools.ts';
import {measureTools} from './measureTools.ts';
export const SITE_NAME = 'ProperSums';
export const SITE_URL = 'https://propersums.co.uk';
export const CONTACT_EMAIL = 'hello@propersums.co.uk';
export const ADS_ENABLED = false;
export const updated = '2026-12-23';

export const categories = {
  motoring:['Motoring','Compare UK and US miles per gallon with kilometres per litre and litres per 100 km.'],
  'speed-pressure':['Speed & pressure','Convert knots to miles per hour and compare speeds in km/h and metres per second.'],
  'digital-storage':['Digital storage','Compare bytes, megabytes and mebibytes or check a file against an upload limit.'],
  'date-time':['Date & time','Find your birth year or half birthday, count down to a date in UK time, work out exam extra time or convert between Gregorian and Hebrew dates.'],
  electrical:['Electrical','Calculate watts or amps for DC and single-phase or balanced three-phase AC.'],
  'weight-mass': [
    'Weight & mass',
    'Check a weight in stone, compare ounces with grams or estimate the mass of a liquid.',
  ],
  'kitchen-cooking': [
    'Kitchen & cooking',
    'Measure ingredients in millilitres and compare UK and US pints and fluid ounces.',
  ],
  'length-height': ['Length & height','Convert heights and measure linear feet for skirting, fencing or trim.'],
  'maths-geometry': ['Maths & geometry','Convert angles or work out the area of a rectangle, circle or triangle.'],
  temperature: [
    'Temperature',
    'Switch between Fahrenheit and kelvin with a Celsius reading alongside.',
  ],
} as const;

const originalTools = {
  stone: {
    category: 'weight-mass',
    slug: 'pounds-to-stone',
    name: 'Pounds to stone',
    keywords: 'lb lbs st kg stones pound kilogram kilograms',
    title: 'Lbs to Stones Converter (UK Stone and Pounds)',
    description:
      '100 lb equals 7 st 2 lb. Convert pounds into stone and pounds, decimal stone and kilograms, or reverse using separate st and lb fields.',
    h1: 'Lbs to Stones and Pounds Converter',
    intro: 'Convert pounds to stone and pounds, decimal stone or kilograms.',
    initial: 100,
  },
  liquid: {
    category: 'weight-mass',
    slug: 'litres-to-kg',
    name: 'Litres to kg',
    keywords:
      'l litre liter liters kilogram kilograms milk water oil pint pints gallon gallons uk density',
    title: 'Litres to kg Converter (L to kg): Water, Milk & Oil',
    description:
      'Convert litres to kilograms for water, milk or olive oil. Enter your own density, switch back to litres or check a UK pint of milk.',
    h1: 'Litres to Kilograms Converter (L to kg)',
    intro: 'The weight of a litre depends on the liquid.',
    initial: 1,
  },
  ounce: {
    category: 'weight-mass',
    slug: 'ounces-to-grams',
    name: 'Ounces to grams',
    keywords: 'oz g ounce gram troy fluid fl uk us fraction fractions',
    title: 'Ounces to Grams Converter (oz to g): 5 oz and 28 oz',
    description:
      '1 oz is 28.35 g rounded. Convert 5 oz, 28 oz or a fraction to grams, go from grams to ounces, and avoid fluid ounce mix-ups.',
    h1: 'Ounces to Grams Converter (oz to g)',
    intro: 'The weight in grams depends on the ounce type.',
    initial: 1,
  },
  jug: {
    category: 'kitchen-cooking',
    slug: 'grams-to-ml',
    name: 'Grams to ml',
    keywords:
      'g gram millilitre millilitres milliliter milliliters flour milk water oil density',
    title: 'Grams to ml Converter: Milk, Flour, Oil & Water',
    description:
      'Convert grams into ml for water, milk, oil and wheat flour. Compare 100 g portions and see why a measuring jug gives different readings.',
    h1: 'Grams to ml Converter by Ingredient',
    intro: 'The volume depends on the ingredient.',
    initial: 100,
  },
  heat: {
    category: 'temperature',
    slug: 'fahrenheit-to-kelvin',
    name: 'Fahrenheit to kelvin',
    keywords: 'f °f k c °c celsius degree degrees',
    title: 'Fahrenheit to Kelvin Converter (°F to K) and Formula',
    description:
      '0 °F is about 255.37 K. Convert Fahrenheit to kelvin, check the Celsius equivalent and see the formula for freezing, boiling and absolute zero.',
    h1: 'Fahrenheit to Kelvin Converter (°F to K)',
    intro: 'Convert Fahrenheit to kelvin, with Celsius shown alongside.',
    initial: 0,
  },
} as const;
export type Id = keyof typeof originalTools;
export const tools = {...originalTools,...measureTools,...newTools};
export type ToolId=keyof typeof tools;
export const ids = Object.keys(tools) as ToolId[];
export const path = (id: ToolId) =>
  '/' + tools[id].category + '/' + tools[id].slug + '/';
export const info = {
  about: [
    'About',
    'Use these tools to convert weights, kitchen measures, temperatures, heights and speeds. Compare fuel economy and digital storage sizes or calculate electrical power, angles, area, linear feet and patio fall. In the kitchen you can also estimate water freezing time. The date and time tools cover birth years, half birthdays, countdowns, exam extra time and Hebrew calendar dates. Each guide explains the calculation and its assumptions.',
  ],
  privacy: [
    'Privacy',
    'Calculations and searches run in your browser. This site sets no cookies and sends no entries to a server. A hosting provider may log page requests. Copy writes the result to your device’s clipboard.',
  ],
  contact: [
    'Contact',
    'To report a conversion issue, include the tool name, the units and an example value.',
  ],
  terms: [
    'Terms',
    'Use these tools for everyday estimates. Displayed values are rounded and food densities vary. Check the original measurements whenever exact precision matters.',
  ],
};
export const absolute = (url: string) => new URL(url, SITE_URL).href;
