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
  bytes: {
    category: 'digital-storage',
    slug: 'bytes-to-mb',
    title: 'Bytes to MB Converter | Megabytes and MiB',
    h1: 'Bytes to Megabytes Converter',
    description:
      'Convert bytes to megabytes and mebibytes side by side. Check a file against an upload limit and see why 1,000,000 bytes equals 1 MB.',
    name: 'Bytes to MB',
    keywords: 'byte megabytes mebibytes mib bits file size upload limit',
    intro: 'Check a file size in megabytes and mebibytes.',
  },
  megabytes: {
    category: 'digital-storage',
    slug: 'mb-to-bytes',
    title: 'MB to Bytes Converter | Megabytes and MiB to Bytes',
    h1: 'Megabytes to Bytes Converter',
    description:
      'Convert MB to bytes with exact decimal and binary results. Check 1 MB, 2.5 MB or 25 MB, and copy a whole-byte upload limit without commas.',
    name: 'MB to bytes',
    keywords: 'megabytes mebibytes mib file size upload limit',
    intro: 'Find the byte count for a decimal or binary file size.',
  },
  fluidOz: {
    category: 'kitchen-cooking',
    slug: 'ounces-to-ml',
    title: 'Ounces to ml Converter | UK and US Fluid Ounces',
    h1: 'Ounces to ml Converter',
    description:
      'Convert ounces to ml for UK and US recipes. Compare 1, 8 and 120 fluid ounces, swap ml to fl oz and check when an ingredient density is needed.',
    name: 'Ounces to ml',
    keywords: 'fluid ounce fl oz millilitres UK US density',
    intro: 'Compare UK and US fluid ounces in millilitres.',
  },
  pounds: {
    category: 'weight-mass',
    slug: 'kg-to-lb',
    title: '0.2 kg to lb | Kilograms to Pounds Calculator',
    h1: '0.2 kg to lb and Kilograms to Pounds Calculator',
    description:
      '0.2 kg is about 0.440925 lb or 7.0548 oz. Convert kilos to pounds, ounces and UK stone and pounds, then swap back to kilograms.',
    name: 'Kg to lb',
    keywords: 'kilograms kilos pound pounds lbs stone ounces 0.2 kg',
    intro: 'Convert kilograms to pounds, ounces and stone.',
  },
  linear: {
    category: 'length-height',
    slug: 'linear-feet',
    title: 'How to Figure Out Linear Feet | Free Calculator',
    h1: 'How to Figure Out Linear Feet',
    description:
      'Measure linear feet for skirting, fencing or trim. Add runs, subtract doorways and see total feet, metres, waste and the estimated number of boards.',
    name: 'Linear feet calculator',
    keywords: 'runs metres ft inches boards skirting fencing trim waste stock',
    intro: 'Measure the length of skirting, fencing or trim.',
  },
} as const;
export type NewId = keyof typeof newTools;
