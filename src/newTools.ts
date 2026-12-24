export const newTools = {
  kilos: {
    category: 'weight-mass',
    slug: 'stones-to-kg',
    title: 'Stones to Kilograms Conversion | Stone and lb to kg',
    h1: 'Stones to Kilograms Conversion',
    description:
      'Convert stone and pounds to kg, or enter decimal stone. Compare 10 st 7 lb with 10.7 st, check the UK weight chart and switch back to kilos or stone.',
    name: 'Stones to kg',
    keywords: 'stone kilograms lb st kilos pounds',
    intro: 'Enter stone and pounds or a decimal weight in stone.',
  },
  pints: {
    category: 'kitchen-cooking',
    slug: 'pints-to-litres',
    title: 'Pints to Litres Converter | UK and US Liquid Pints',
    h1: 'Pints to Litres Converter',
    description:
      'Convert pints to litres and millilitres. One UK pint is 568.26125 ml. Compare US liquid pints, check milk bottle sizes or convert litres back to pints.',
    name: 'Pints to litres',
    keywords: 'pint litre milk ml UK US imperial liquid',
    intro: 'Compare UK and US pints in litres and millilitres.',
  },
  birthday: {
    category: 'date-time',
    slug: 'half-birthday-calculator',
    title: 'Half Birthday Calculator | When Is My Half Birthday?',
    h1: 'Calculate Half Birthdays',
    description:
      'Calculate half birthdays by adding six calendar months. See your next date, weekday, days left and how leap years and month ends affect the result.',
    name: 'Half birthday calculator',
    keywords: 'birthdays dates six months',
    intro: 'Find your next half birthday in London time.',
  },
  power: {
    category: 'electrical',
    slug: 'amps-to-watts',
    title: 'Amps to Watts Calculator | UK 230 V, AC and DC',
    h1: 'Amps to Watts Calculator',
    description:
      'Convert amperage to watts using volts and power factor. Compare 12 V DC, UK 230 V single-phase and balanced three-phase examples in watts and kW.',
    name: 'Amps to watts',
    keywords: 'ampere watt volts voltage current power factor ac dc kw',
    intro: 'Calculate power from current and voltage.',
  },
  until: {
    category: 'date-time',
    slug: 'days-until',
    title: 'How Many Days Until? UK Date and Time Countdown',
    h1: 'How Many Days Until Your Date?',
    description:
      'Count calendar days until any date, Christmas or New Year. Check how long till 12am and see the live hours and minutes left in UK time.',
    name: 'Days until',
    keywords: 'countdown midnight Christmas New Year date time 12am',
    intro: 'Count down to a date and time in the UK.',
  },
} as const;
export type NewId = keyof typeof newTools;
