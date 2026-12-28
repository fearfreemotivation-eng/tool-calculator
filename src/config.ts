import {batch10Tools} from './batch10Tools.ts';
import {batch9Tools} from './batch9Tools.ts';
import {newTools} from './newTools.ts';
import {measureTools} from './measureTools.ts';
export const SITE_NAME = 'ProperSums';
export const SITE_URL = 'https://propersums.co.uk';
export const CONTACT_EMAIL = 'hello@propersums.co.uk';
export const ADS_ENABLED = false;
export const updated = '2026-12-24';

export const categories = {
  'weight-mass': [
    'Weight & mass',
    'Check a weight in stone, compare ounces with grams or estimate the mass of a liquid.',
  ],
  'kitchen-cooking': [
    'Kitchen & cooking',
    'Measure ingredients in millilitres and compare UK and US pints and fluid ounces.',
  ],
  temperature: [
    'Temperature',
    'Switch between Fahrenheit and kelvin with a Celsius reading alongside.',
  ],
  'length-height': ['Length & height','Convert heights and measure linear feet for skirting, fencing or trim.'],
  'maths-geometry': ['Maths & geometry','Convert angles or work out the area of a rectangle, circle or triangle.'],
  'date-time':['Date & time','Find your next birthday, birth year or half birthday, count down to a date in UK time, work out exam extra time or convert between Gregorian and Hebrew dates.'],
  'digital-storage':['Digital storage','Compare bytes, megabytes and mebibytes or check a file against an upload limit.'],
  electrical:['Electrical','Calculate watts or amps for DC and single-phase or balanced three-phase AC.'],
  'finance-property':['Finance & Property','Estimate buy-to-let borrowing and monthly payments using your expected rent, property price and mortgage assumptions.'],
  motoring:['Motoring','Compare UK and US miles per gallon with kilometres per litre and litres per 100 km.'],
  'speed-pressure':['Speed & pressure','Convert knots to miles per hour and compare speeds in km/h and metres per second.'],
} as const;

const originalTools = {
  stone: {
    category: 'weight-mass',
    slug: 'pounds-to-stone',
    name: 'Pounds to stone',
    keywords: 'lb lbs st kg stones pound kilogram kilograms',
    title: 'Lbs to Stones – Instant Weight Converter',
    description:
      'Convert pounds to stones instantly with our easy-to-use weight converter. Enter a value in pounds to get your result in stones.',
    h1: 'Pounds (lbs) to Stone Converter',
    lead:
      'There are exactly 14 pounds in one stone. Divide the pounds by 14. The whole number gives you the stones and the remainder gives you the extra pounds.',
    intro: 'Enter your weight in pounds to convert it to stone.',
    initial: 100,
  },
  liquid: {
    category: 'weight-mass',
    slug: 'litres-to-kg',
    name: 'Litres to kg',
    keywords:
      'l litre liter liters kilogram kilograms milk water oil pint pints gallon gallons uk density',
    title: 'Litres to Kilograms – Instant Calculator for Liquids',
    description:
      'Convert litres to kg instantly with our free calculator. Choose water, milk or olive oil, or enter a custom density to find out how much your liquid weighs.',
    h1: 'Litres to Kilograms Converter',
    lead:
      'A litre of water weighs about 1 kg, but a litre of milk weighs around 1.03 kg and a litre of olive oil weighs about 0.92 kg. The difference comes down to density.',
    intro: 'Find out how much your liquid weighs in kilograms. Simply select a liquid and enter the volume.',
    initial: 1,
  },
  ounce: {
    category: 'weight-mass',
    slug: 'ounces-to-grams',
    name: 'Ounces to grams',
    keywords: 'oz g ounce gram troy fluid fl uk us fraction fractions',
    title: 'Ounces to Grams Converter – Fractions & Decimals',
    description:
      'Convert ounces to grams instantly with our free calculator. Enter fractions or decimals and choose from regular, troy or fluid ounces.',
    h1: 'Ounces to Grams Converter',
    lead:
      'A regular ounce weighs about 28.35 g and a troy ounce about 31.10 g.',
    intro: 'Enter ounces as a number or fraction, such as 2½.',
    initial: 1,
  },
  jug: {
    category: 'kitchen-cooking',
    slug: 'grams-to-ml',
    name: 'Grams to ml',
    keywords:
      'g gram millilitre millilitres milliliter milliliters flour milk water oil density',
    title: 'Grams to ml Converter – Flour, Sugar, Milk & More',
    description:
      'Convert grams to ml in seconds. Choose your ingredient, enter the weight and get the right amount for your recipe.',
    h1: 'Grams to ml Calculator',
    lead:
      '100 g of water fills about 100 ml, while 100 g of flour takes up roughly 192 ml. The difference comes down to how dense each ingredient is.',
    intro: 'See how many millilitres you need for your recipe.',
    initial: 100,
  },
  heat: {
    category: 'temperature',
    slug: 'fahrenheit-to-kelvin',
    name: 'Fahrenheit to kelvin',
    keywords: 'f °f k c °c celsius degree degrees',
    title: 'Fahrenheit to Kelvin – Instant Converter & Formula',
    description:
      'Convert Fahrenheit to Kelvin instantly with our free calculator. Enter °F to see kelvin and Celsius, with the formula and step-by-step working.',
    h1: 'Fahrenheit to Kelvin Converter',
    lead:
      'Imagine your thermometer shows 68°F. You want to know what that temperature is in kelvin. To find out, first convert Fahrenheit to Celsius, then convert Celsius to kelvin.',
    intro: 'Get your temperature in kelvin instantly. Just enter the Fahrenheit value.',
    initial: 0,
  },
} as const;
export type Id = keyof typeof originalTools;
export const tools = {...originalTools,...measureTools,...newTools,...batch9Tools,...batch10Tools};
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
