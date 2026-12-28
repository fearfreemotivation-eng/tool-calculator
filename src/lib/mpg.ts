import { exact, type Exact } from './exact';
import { places, weightsAct, type ToolForm, type Values } from './toolForm';

export const mile = '1.609344';
export const mileSource = [
  'NIST · International mile',
  'https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors',
];
export const ukGallon = '4.54609';
export const usGallon = '3.785411784';

export const mpgForwardPresets: [string, string][] = [
  ['20', '20'],
  ['30', '30'],
  ['40', '40'],
  ['50', '50'],
  ['60', '60'],
  ['70', '70'],
];

export const mpgReversePresets: [string, string][] = [
  ['5', '5'],
  ['10', '10'],
  ['15', '15'],
  ['20', '20'],
  ['25', '25'],
  ['30', '30'],
];

export const mpgForwardRows = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80];
export const mpgReverseRows = [1, 2, 5, 8, 10, 12, 15, 18, 20, 22, 25, 28, 30, 35, 40];

export function efficiency(mpgVal: Exact, gallon = ukGallon) {
  return mpgVal.times(mile).over(gallon);
}

export function mileage(kmlVal: Exact, gallon = ukGallon) {
  return kmlVal.times(gallon).over(mile);
}

export function fixed(value: Exact, d = 2) {
  const [n, f = ''] = value.show(d, false).split('.');
  return d === 0 ? n : n + '.' + f.padEnd(d, '0');
}

function fmtGBP(amount: Exact) {
  return '£' + fixed(amount, 2);
}

export function mpgChart(reverse: boolean) {
  if (reverse) {
    return {
      title: 'km/L to MPG conversion chart',
      linkLabel: 'km/L to MPG conversion chart ↓',
      headers: ['km/L', 'UK MPG', 'US MPG'],
      rows: mpgReverseRows.map((k) => [
        exact(k).full(),
        fixed(mileage(exact(k), ukGallon), 2),
        fixed(mileage(exact(k), usGallon), 2),
      ]),
    };
  }
  return {
    title: 'MPG to km/L conversion chart',
    linkLabel: 'MPG to km/L conversion chart ↓',
    headers: ['MPG', 'UK km/L', 'US km/L'],
    rows: mpgForwardRows.map((m) => [
      exact(m).full(),
      fixed(efficiency(exact(m), ukGallon), 2),
      fixed(efficiency(exact(m), usGallon), 2),
    ]),
  };
}

export function mpgComparison(v: Values) {
  const val = exact(v.amount);
  const reverse = v.direction === 'reverse';
  const isUk = (v.gallon || 'UK') === 'UK';
  if (reverse) {
    return {
      sameNumTitle: `Same ${val.full()} km/L expressed in each gallon standard`,
      sameNumA: `${val.full()} km/L ≈ ${fixed(mileage(val, ukGallon), 2)} UK MPG`,
      sameNumB: `${val.full()} km/L ≈ ${fixed(mileage(val, usGallon), 2)} US MPG`,
      samePhysTitle: 'Equivalent gallon ratio',
      samePhys: isUk
        ? `1 UK MPG ≈ ${fixed(exact(usGallon).over(ukGallon), 4)} US MPG`
        : `1 US MPG ≈ ${fixed(exact(ukGallon).over(usGallon), 4)} UK MPG`,
    };
  }
  const samePhys = isUk
    ? val.times(usGallon).over(ukGallon)
    : val.times(ukGallon).over(usGallon);
  return {
    sameNumTitle: 'A. Same number using different gallons',
    sameNumA: `${val.full()} UK MPG ≈ ${fixed(efficiency(val, ukGallon), 2)} km/L`,
    sameNumB: `${val.full()} US MPG ≈ ${fixed(efficiency(val, usGallon), 2)} km/L`,
    samePhysTitle: 'B. Same physical fuel economy',
    samePhys: isUk
      ? `${val.full()} UK MPG ≈ ${fixed(samePhys, 2)} US MPG`
      : `${val.full()} US MPG ≈ ${fixed(samePhys, 2)} UK MPG`,
  };
}

export function mpgCalculation(v: Values) {
  const val = exact(v.amount);
  const reverse = v.direction === 'reverse';
  const isUk = (v.gallon || 'UK') === 'UK';
  const galVal = isUk ? ukGallon : usGallon;
  const galLabel = isUk ? 'UK' : 'US';
  const p = Number(v.places ?? 2);

  if (reverse) {
    const prod = val.times(galVal);
    const out = mileage(val, galVal);
    return {
      heading: `${val.full()} km/L to ${galLabel} MPG`,
      steps: [
        {
          title: `Step 1 — Multiply km/L by litres per ${galLabel} gallon`,
          note: `One ${galLabel} gallon contains ${galVal} litres.`,
          eq: `${val.full()} × ${galVal} = ${prod.show(5)} km`,
        },
        {
          title: 'Step 2 — Convert kilometres to miles',
          note: `One international mile equals ${mile} kilometres.`,
          eq: `${prod.show(5)} ÷ ${mile} ≈ ${fixed(out, p)} ${galLabel} MPG`,
        },
      ],
      result: `${val.full()} km/L is approximately ${fixed(out, p)} ${galLabel} MPG.`,
    };
  }
  const km = val.times(mile);
  const out = efficiency(val, galVal);
  return {
    heading: `${val.full()} ${galLabel} MPG`,
    steps: [
      {
        title: 'Step 1 — Convert miles to kilometres',
        note: `One mile equals ${mile} kilometres.`,
        eq: `${val.full()} × ${mile} = ${km.show(5)} km`,
      },
      {
        title: 'Step 2 — Convert gallons to litres',
        note: `One ${galLabel} gallon contains ${galVal} litres.`,
        eq: `1 ${galLabel} gallon = ${galVal} L`,
      },
      {
        title: 'Step 3 — Find the distance per litre',
        eq: `${km.show(5)} ÷ ${galVal} ≈ ${fixed(out, p)} km/L`,
      },
    ],
    result: `Your car travels approximately ${fixed(out, p)} kilometres on one litre of fuel.`,
  };
}

export function currentKml(v: Values): Exact {
  const val = exact(v.amount);
  if (v.direction === 'reverse') return val;
  return efficiency(val, (v.gallon || 'UK') === 'UK' ? ukGallon : usGallon);
}

export function journeyCost(
  v: Values,
  distanceRaw: string,
  unit: string,
  pricePenceRaw: string,
  isReturn: boolean,
) {
  const kml = currentKml(v);
  if (!kml.n) throw Error('Enter a fuel economy above zero to estimate journey cost.');
  let dist: Exact;
  try {
    dist = exact(distanceRaw);
  } catch {
    throw Error('Enter a valid journey distance of zero or more.');
  }
  let pricePence: Exact;
  try {
    pricePence = exact(pricePenceRaw);
  } catch {
    throw Error('Enter a valid fuel price of zero or more pence per litre.');
  }
  const oneWayKm = unit === 'km' ? dist : dist.times(mile);
  const oneWayMiles = unit === 'km' ? dist.over(mile) : dist;
  const litresOneWay = oneWayKm.over(kml);
  const costOneWayGbp = litresOneWay.times(pricePence).over(100);
  const litresReturn = litresOneWay.times(2);
  const costReturnGbp = costOneWayGbp.times(2);
  const costPerMileP = oneWayMiles.n ? costOneWayGbp.times(100).over(oneWayMiles) : exact(0);
  const costPerKmP = oneWayKm.n ? costOneWayGbp.times(100).over(oneWayKm) : exact(0);

  return {
    litresText: fixed(isReturn ? litresReturn : litresOneWay, 2) + ' litres',
    costText: fmtGBP(isReturn ? costReturnGbp : costOneWayGbp),
    oneWayCostText: fmtGBP(costOneWayGbp),
    returnCostText: fmtGBP(costReturnGbp),
    perMileText: fixed(costPerMileP, 2) + 'p',
    perKmText: fixed(costPerKmP, 2) + 'p',
  };
}

export function drivingRange(v: Values, litresRaw: string) {
  const kml = currentKml(v);
  let litres: Exact;
  try {
    litres = exact(litresRaw);
  } catch {
    throw Error('Enter a fuel quantity of zero or more litres.');
  }
  const rangeKm = litres.times(kml);
  const rangeMiles = rangeKm.over(mile);
  return {
    kmText: fixed(rangeKm, 2) + ' kilometres',
    milesText: fixed(rangeMiles, 2) + ' miles',
    rangeKm,
    rangeMiles,
  };
}

const digits = places(6, 2);
delete digits.options!['0'];
delete digits.options!['1'];

export function mpgReading(v: Values, sourceAmount?: string) {
  const reverse = v.direction === 'reverse';
  const galName = v.gallon || 'UK';
  const isUk = galName === 'UK';
  const galVal = isUk ? ukGallon : usGallon;
  const convert = reverse ? mileage : efficiency;
  const p = Number(v.places ?? 2);
  const inputVal =
    sourceAmount !== undefined
      ? reverse
        ? efficiency(exact(sourceAmount), galVal)
        : mileage(exact(sourceAmount), galVal)
      : exact(v.amount);
  const main = convert(inputVal, galVal);
  const kml = reverse ? inputVal : main;
  const consumption = kml.n ? fixed(exact(100).over(kml), p) + ' L/100 km' : 'Not defined at 0';
  const result = fixed(main, p) + (reverse ? ` ${galName} MPG` : ' km/L');
  const summary = reverse
    ? kml.n
      ? `${fixed(inputVal, p)} km/L is about ${fixed(main, p)} ${galName} MPG.`
      : 'Enter a fuel economy above zero to calculate consumption.'
    : `Your car can travel about ${fixed(main, p)} km on one litre of fuel.`;
  return {
    main: result,
    copy: fixed(main, Math.max(p, 4)) + (reverse ? ` ${galName} MPG` : ' km/L'),
    detail: `${consumption}\n${summary}`,
    key: inputVal.full(),
    generated: fixed(inputVal, p),
    swap: {
      direction: reverse ? 'forward' : 'reverse',
      amount: fixed(main, p),
    },
  };
}

export const mpg: ToolForm = {
  rows: [
    [
      {
        id: 'gallon',
        label: 'Gallon',
        value: 'UK',
        options: { UK: 'UK MPG', US: 'US MPG' },
      },
      digits,
    ],
    [{ id: 'amount', label: 'Miles per gallon (MPG)', value: '40' }],
  ],
  helper: 'Choose UK MPG for a British fuel economy figure or US MPG for an American one.',
  presets: Object.fromEntries(mpgForwardPresets),
  calculate(v) {
    return mpgReading(v);
  },
  table: {
    headers: ['MPG', 'UK km/L', 'US km/L'],
    rows: mpgChart(false).rows,
  },
  guide: {
    formula: 'UK MPG × approximately 0.354006',
    sections: [
      ['How to convert MPG to km/L', ''],
      [
        'MPG to km/L conversion chart',
        'Calculated from exact mile and gallon definitions. Selected gallon column is highlighted.',
        0,
      ],
    ],
    furtherReading: [],
    faq: [
      [
        'How do I convert MPG to km per litre?',
        'Multiply MPG by 1.609344 to convert miles to kilometres, then divide by 4.54609 for UK gallons or 3.785411784 for US gallons.',
      ],
      [
        'What is 40 UK MPG in km per litre?',
        '40 UK MPG is approximately 14.16 km/L (about 7.06 L/100 km). That means your car travels just over 14 km on a single litre of fuel.',
      ],
      [
        'Why are UK and US MPG different?',
        'A UK imperial gallon holds 4.54609 litres while a US liquid gallon holds 3.785411784 litres. Because the UK gallon is larger, the same car has a higher UK MPG reading.',
      ],
      [
        'How do I convert km per litre back to MPG?',
        'Press Swap, select UK MPG or US MPG, and enter your km/L figure. The calculator multiplies km/L by litres per gallon and divides by 1.609344.',
      ],
      [
        'How do I convert km/L to litres per 100 km?',
        'Divide 100 by the km/L value. Higher km/L means better efficiency, while lower L/100 km means less fuel used over 100 km.',
      ],
    ],
    sources: [
      weightsAct,
      mileSource,
      [
        'NIST Handbook 133 · US gallons and inches',
        'https://nvlpubs.nist.gov/nistpubs/hb/2012/NIST.HB.133-2013.pdf#page=167',
      ],
    ],
  },
};
