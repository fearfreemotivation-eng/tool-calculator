import { exact, Exact } from './exact';
import { foods } from './foodPortions';
import { chart } from './plannerCharts';
import type { Planner } from '../batch10Tools';
import {
  read,
  money,
  mortgage,
  payment,
  quantity,
  portions,
  packs,
  fmt,
  groupSizes,
  slopes,
  mileages,
  solve,
  slopeValue,
  signed,
  lengths,
  ratio,
  numberOf,
  trip,
  combined,
  fuelCost,
  economy,
} from './plannerMath';
const el = (id: string) => document.getElementById(id)!;
const input = (id: string) => el(id) as HTMLInputElement;
const val = (id: string) => input(id).value;
const set = (id: string, v: string) => (input(id).value = v);
const idx = (id: string) => (el(id) as HTMLSelectElement).selectedIndex;
const show = (id: string, on: boolean) => (el(id).hidden = !on);
const text = (id: string, v: string) => {
  if (el(id) && el(id).textContent !== v) el(id).textContent = v;
};
const field = (id: string, on: boolean) =>
  (document.querySelector<HTMLElement>('[data-field="' + id + '"]')!.hidden =
    !on);
const label = (id: string, t: string) =>
  (document.querySelector<HTMLLabelElement>(
    'label[for="' + id + '"]',
  )!.textContent = t);
const root = el('calculator') as HTMLFieldSetElement;
const id = root.dataset.planner as Planner;
const places = () => (el('places') ? +val('places') : 2);
const num = (key: string, name: string, pos = false, whole = false) =>
  read(val(key), name, pos, whole);
const error = (e: unknown) =>
  e instanceof Error ? e.message : 'Check your inputs.';
function optional(key: string, fn: () => string) {
  try {
    text(key, fn());
  } catch (e) {
    text(key, error(e));
  }
}
function steps(...lines: string[]) {
  el('steps').replaceChildren(
    ...lines.map((line) => {
      const p = document.createElement('p');
      p.textContent = line;
      return p;
    }),
  );
}
const presets = [...root.querySelectorAll<HTMLButtonElement>('[data-preset]')];
function selectPreset(v: string) {
  presets.forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.preset === v)),
  );
}
function table(grid: ReturnType<typeof chart>, at: number) {
  const t = el('planner-chart') as HTMLTableElement;
  t.hidden = false;
  text('caption-0', grid.title);
  text('chart-link', grid.title + ' ↓');
  grid.headers.forEach((v, i) => (t.rows[0].cells[i].textContent = v));
  grid.rows.forEach((line, i) => {
    const row = t.rows[i + 1];
    row.removeAttribute('aria-current');
    if (i === at) row.setAttribute('aria-current', 'true');
    line.forEach((v, j) => (row.cells[j].textContent = v));
  });
}
let byPercent = false,
  reverse = false,
  odometer = false,
  generated: Exact | undefined,
  next: Exact | undefined;
function rental() {
  const pay = idx('mode') === 1;
  show('payment-fields', pay);
  show('deposit-fields', pay);
  show('adjust', !pay);
  const holder = el(pay ? 'payment-fields' : 'adjust');
  if (el('terms').parentElement !== holder) holder.append(el('terms'));
  if (pay) set(byPercent ? 'deposit' : 'percent', '');
  const price = num('price', 'property price', true);
  let dep: Exact | undefined;
  if (pay) {
    const source = byPercent ? 'percent' : 'deposit',
      target = byPercent ? 'deposit' : 'percent';
    const x = num(source, 'deposit');
    dep = byPercent ? price.times(x).over(100) : x;
    if (dep.minus(price).n <= 0n)
      set(
        target,
        (byPercent ? dep : dep.times(100).over(price)).show(
          byPercent ? 2 : 5,
          false,
        ),
      );
  }
  const rent =
    pay && !val('amount') ? exact(0) : num('amount', 'monthly rent', !pay);
  const ltv = pay ? exact(0) : num('ltv', 'maximum LTV', true),
    icr = pay ? exact(0) : num('icr', 'interest cover ratio', true),
    stress = pay ? exact(0) : num('stress', 'stress rate', true);
  const m = mortgage(price, rent, ltv, icr, stress, dep);
  const rate = num('rate', 'mortgage rate'),
    years = numberOf(num('years', 'mortgage term', true, true)),
    repay = !!idx('repayment');
  if (rate.minus(100).n > 0n)
    throw Error('Use a mortgage rate from 0% to 100%.');
  const monthly = payment(m.loan, rate, years, repay);
  const gb = (x: Exact) => money(x, true);
  const signedMoney = (x: Exact) =>
    x.n < 0n ? '−' + money(exact(0).minus(x)) : money(x);
  const notes = pay
    ? ['Loan = ' + gb(price) + ' − ' + gb(m.deposit) + ' = ' + gb(m.loan)]
    : [
        '1. Yearly rent = ' + gb(rent) + ' × 12 = ' + gb(m.annual),
        '2. Rent must cover ' +
          icr.full() +
          '% of interest tested at ' +
          stress.full() +
          '%. Rent limit = ' +
          gb(m.annual) +
          ' ÷ (' +
          stress.over(100).full() +
          ' × ' +
          icr.over(100).full() +
          ') ≈ ' +
          money(m.byRent),
        '3. Property limit = ' +
          gb(price) +
          ' × ' +
          ltv.full() +
          '% = ' +
          gb(m.byValue) +
          '. Use the lower loan to meet both limits. ' +
          m.limit +
          '.',
        '4. Deposit = ' +
          gb(price) +
          ' − ' +
          gb(m.loan) +
          ' = ' +
          gb(m.deposit),
      ];
  steps(
    ...notes,
    repay
      ? rate.n
        ? 'Monthly rate r = ' +
          rate.full() +
          '% ÷ 12. For ' +
          years * 12 +
          ' payments, ' +
          gb(m.loan) +
          ' × r ÷ (1 − (1 + r)⁻⁽ᴺ⁾) ≈ ' +
          money(monthly) +
          ' per month.'
        : 'At zero interest, ' +
          gb(m.loan) +
          ' ÷ ' +
          years * 12 +
          ' = ' +
          money(monthly) +
          ' per month.'
      : gb(m.loan) +
          ' × ' +
          rate.full() +
          '% ÷ 12 = ' +
          money(monthly) +
          ' monthly interest.',
  );
  text(
    'assumed',
    'Illustration · ' +
      (pay
        ? ''
        : ltv.full() +
          '% maximum LTV · ' +
          icr.full() +
          '% ICR · ' +
          stress.full() +
          '% stress · ') +
      rate.full() +
      '% mortgage rate · ' +
      years +
      ' years' +
      (repay ? '' : '\nThe original loan remains due at the end.'),
  );
  optional('balance', () => {
    const costs = Array.from({ length: 5 }, (_, i) =>
      read(val('cost' + i) || '0', 'monthly cost'),
    ).reduce((x, y) => x.plus(y));
    return [
      'Monthly rent ' + money(rent),
      'Monthly payment ' + money(monthly),
      'Before expenses ' + signedMoney(rent.minus(monthly)) + ' per month',
      'After listed expenses ' +
        signedMoney(rent.minus(monthly).minus(costs)) +
        ' per month',
      'Annual rent ' + money(m.annual),
      'Gross rental yield ' + m.yieldPct.show(2) + '%',
    ].join('\n');
  });
  el('rates').replaceChildren();
  for (const change of [-1, -0.5, 0, 0.5, 1]) {
    const r = change < 0 ? rate.minus(-change) : rate.plus(change);
    if (r.n < 0n) continue;
    const p = document.createElement(change ? 'p' : 'strong');
    p.textContent =
      r.full() +
      '% · ' +
      money(payment(m.loan, r, years, repay)) +
      ' per month' +
      (change ? '' : ' (selected)');
    el('rates').append(p);
  }
  return [
    pay ? 'Monthly payment' : 'Estimated borrowing',
    pay ? money(monthly) : gb(m.loan),
    (pay ? 'Loan ' + gb(m.loan) + ' · Deposit ' : 'Estimated deposit ') +
      gb(m.deposit) +
      ' · LTV ' +
      m.ltv.show(2) +
      '%\n' +
      (pay ? '' : 'Monthly payment ' + money(monthly) + ' · ') +
      val('repayment') +
      (pay ? '' : '\n' + m.limit),
  ];
}
function portion() {
  const custom = val('food') === 'custom',
    food = foods[+val('food')],
    unit = custom ? val('unit') : 'g',
    name = custom ? val('food-name').trim() || 'Custom food' : food.name;
  show('personal', custom);
  label('amount', custom ? 'People' : 'Adults');
  label('portion', 'Portion per person (' + unit + ')');
  label('pack', 'Pack size (' + unit + ')');
  const ex = idx('extra');
  field('additional-count', ex === 3);
  text(
    'basis',
    (custom ? 'Custom' : 'Adult') + ' portions for one meal, without extras.',
  );
  const size = num('portion', 'portion size', true);
  selectPreset(!custom && !size.minus(food.g).n ? val('food') : '');
  const grid = chart(id, 2, false, name, size, unit);
  table(grid, -1);
  const people = num('amount', 'number of people', true, true),
    meals = num('meals', 'number of meals', true, true),
    extra =
      ex === 3
        ? num('additional-count', 'additional servings', false, true)
        : exact(ex);
  const { base, added, total } = portions(size, people, meals, extra);
  const q = (x: Exact) => quantity(x, unit);
  table(
    grid,
    meals.minus(1).n || extra.n ? -1 : groupSizes.indexOf(numberOf(people)),
  );
  const addition = added.n
    ? '\nOriginal ' + q(base) + ' · Extra ' + q(added)
    : '';
  steps(
    'How much ' + name + ' do you need?',
    q(size) +
      ' × ' +
      people.full() +
      ' = ' +
      q(size.times(people)) +
      ' per meal.',
    q(size.times(people)) + ' × ' + meals.full() + ' = ' + q(base) + '.',
    ...(added.n
      ? [
          extra.full() +
            ' extra per meal × ' +
            meals.full() +
            ' × ' +
            q(size) +
            ' = ' +
            q(added),
        ]
      : []),
    'You’ll need approximately ' + q(total) + ' of ' + name + '.',
  );
  optional('purchases', () => {
    if (!val('pack')) return '';
    const p = packs(
      total,
      num('pack', 'pack size', true),
      val('pack-price') ? num('pack-price', 'price per pack') : undefined,
    );
    return (
      p.count +
      ' whole pack' +
      (p.count === 1n ? '' : 's') +
      ' · Purchased ' +
      q(p.bought) +
      ' · Left over ' +
      q(p.left) +
      (p.cost ? ' · Cost ' + money(p.cost) : '')
    );
  });
  return [
    'Total needed',
    q(total),
    q(size) +
      ' per person · ' +
      people.full() +
      (people.minus(1).n ? ' people' : ' person') +
      ' · ' +
      meals.full() +
      (meals.minus(1).n ? ' meals' : ' meal') +
      addition +
      '\n' +
      (custom ? name : food.note),
  ];
}
function spec(key: string, value: string, div: string) {
  const i = idx(key);
  field(div, i === 3);
  label(value, i === 3 ? 'Ratio rise' : val(key));
  return slopeValue(
    ['degrees', 'percent', 'decimal', 'ratio'][i],
    val(value),
    val(div),
  );
}
function draw(t: ReturnType<typeof solve>, caption: string) {
  show('diagram', true);
  const scale = Math.min(
    160 / (t.run || Number.MIN_VALUE),
    104 / (Math.abs(t.rise) || Number.MIN_VALUE),
  );
  const x = 50 + t.run * scale,
    y = t.rise < 0 ? 26 : 130,
    z = y - t.rise * scale;
  const line = 'M50 ' + y + 'H' + x + 'V' + z;
  el('edges').setAttribute('d', line + (t.run && t.rise ? 'Z' : ''));
  const sign = Math.sign(t.rise),
    r = Math.min(25, (x - 50) / 3 || 22),
    corner = Math.min(10, r, Math.abs(z - y) / 2);
  const arc =
    'M' +
    (50 + r) +
    ' ' +
    y +
    'A' +
    r +
    ' ' +
    r +
    ' 0 0 ' +
    (sign > 0 ? 0 : 1) +
    ' ' +
    (50 + r * Math.cos(t.radians)) +
    ' ' +
    (y - r * Math.sin(t.radians));
  el('angle-arc').setAttribute(
    'd',
    !sign
      ? ''
      : arc +
          (t.run
            ? 'M' + (x - corner) + ' ' + y + 'v' + -sign * corner + 'h' + corner
            : 'M50 ' + y + 'h30'),
  );
  const labels = el('triangle').querySelectorAll('text');
  labels[0].setAttribute('x', String(50 + (x - 50) / 2));
  labels[0].setAttribute('y', sign < 0 ? '14' : '150');
  labels[0].textContent = t.run ? 'Run' : 'Run 0';
  labels[1].setAttribute('x', String(x + 9));
  labels[1].setAttribute('y', String((y + z) / 2 + 4));
  labels[1].textContent = t.rise ? 'Rise' : 'Rise 0';
  labels[2].setAttribute('x', String(50 + (x - 50) / 2));
  labels[2].setAttribute('y', sign < 0 ? '151' : '14');
  labels[2].textContent = t.rise && t.run ? 'Length' : '';
  labels[3].setAttribute('y', sign < 0 ? '35' : '122');
  labels[3].setAttribute('x', '1');
  text('arc-label', fmt(t.degrees, 2) + '°');
  el('arc-label').setAttribute('font-size', '12');
  text('legend', caption);
}
function rise() {
  const d = places(),
    f = (x: number) => fmt(x, d),
    mode = ['slope', 'rise', 'run'][idx('mode')];
  field('amount', mode !== 'rise');
  field('run', mode !== 'run');
  show('reverse-fields', mode !== 'slope');
  optional('equivalents', () => {
    const v = spec('from', 'slope-value', 'divisor');
    if (typeof v === 'string')
      return (v === 'up' ? '90°' : '−90°') + ' · Vertical · Undefined slope';
    const m = typeof v === 'number' ? v : numberOf(v);
    return (
      f((Math.atan(m) * 180) / Math.PI) +
      '° · ' +
      f(100 * m) +
      '% · Slope ' +
      f(m) +
      ' · Rise : Run ' +
      (v instanceof Exact ? ratio(v, exact(1)) : f(m) + ' : 1')
    );
  });
  const grid = chart(id, d);
  table(grid, -1);
  const vu = val('vertical'),
    hu = val('horizontal'),
    a = lengths[vu],
    b = lengths[hu];
  const v = mode === 'slope' ? 0 : spec('format', 'known', 'den');
  const up =
    mode === 'rise' ? exact(0) : signed(val('amount'), 'rise').times(a);
  const along =
    mode === 'run' ? exact(0) : num('run', 'horizontal run').times(b);
  const t = solve(mode, numberOf(up), numberOf(along), v);
  const m = t.m,
    angle = f(t.degrees) + '°',
    length = f(t.length) + ' m';
  const fraction =
    mode === 'slope'
      ? ratio(up, along)
      : v instanceof Exact
        ? ratio(v, exact(1))
        : m === undefined
          ? t.rise > 0
            ? '1 : 0'
            : '−1 : 0'
          : f(m) + ' : 1';
  const gradient =
    m === undefined
      ? 'Vertical line · Finite slope undefined'
      : !m
        ? 'Flat · 0% · Slope 0'
        : 'Gradient ' +
          f(100 * m) +
          '% · Rise : Run ' +
          fraction +
          ' · Slope ' +
          f(m);
  const match = slopes.findIndex(([n, k]) =>
    mode === 'slope'
      ? !up.times(k).minus(along.times(n)).n
      : v instanceof Exact
        ? !v.times(k).minus(n).n
        : m !== undefined && Math.abs(m - n / k) < 1e-14,
  );
  table(grid, match);
  if (match >= 0 && mode === 'slope') selectPreset(grid.rows[match][0]);
  const desc =
    'Rise ' +
    f(t.rise) +
    ' m · Run ' +
    f(t.run) +
    ' m · Length ' +
    length +
    ' · ' +
    angle;
  draw(t, desc);
  text(
    'units',
    'Hypotenuse ' +
      length +
      ' · ' +
      f(t.radians) +
      ' radians' +
      (m
        ? ' · ' + (m < 0 ? 'Fall' : 'Rise') + ' of 1 in ' + f(1 / Math.abs(m))
        : ''),
  );
  const lines: string[] = [];
  if (mode !== 'slope' && m === undefined)
    lines.push('A vertical line has zero horizontal run.');
  if (vu !== 'm' || hu !== 'm')
    lines.push(
      'Convert to metres first. ' +
        (mode === 'rise'
          ? ''
          : val('amount') +
            ' ' +
            vu +
            ' × ' +
            a +
            ' = ' +
            fmt(t.rise, 10) +
            ' m. ') +
        (mode === 'run'
          ? ''
          : val('run') + ' ' + hu + ' × ' + b + ' = ' + fmt(t.run, 10) + ' m.'),
    );
  if (mode !== 'slope') {
    lines.push(
      val('format') +
        ' = ' +
        val('known') +
        (idx('format') === 3 ? ' : ' + val('den') : '') +
        '. ' +
        [
          'Take the tangent of the angle.',
          'Divide the percentage by 100.',
          'Use the decimal directly.',
          'Divide the rise by the run.',
        ][idx('format')],
    );
    if (m !== undefined)
      lines.push(
        mode === 'rise'
          ? 'Rise = ' +
              f(t.run) +
              ' m × ' +
              f(m) +
              ' ≈ ' +
              f(t.rise) +
              ' m. Divide by ' +
              a +
              ' for ' +
              vu +
              '.'
          : 'Run = ' +
              f(t.rise) +
              ' m ÷ ' +
              f(m) +
              ' ≈ ' +
              f(t.run) +
              ' m. Divide by ' +
              b +
              ' for ' +
              hu +
              '.',
      );
  }
  if (m === undefined)
    lines.push(
      'The run is zero. The line is vertical at ' +
        angle +
        ' and division by zero is undefined.',
    );
  else
    lines.push(
      '1. Rise ÷ run = ' + f(t.rise) + ' ÷ ' + f(t.run) + ' ≈ ' + f(m),
      '2. Gradient = ' + f(m) + ' × 100 ≈ ' + f(m * 100) + '%',
      '3. Inverse tangent gives the angle. tan⁻¹(' + f(m) + ') ≈ ' + angle,
    );
  steps(...lines);
  return mode === 'slope'
    ? ['Slope angle', angle, gradient]
    : [
        mode === 'rise' ? 'Rise' : 'Run',
        mode === 'rise' ? f(t.rise / +a) + ' ' + vu : f(t.run / +b) + ' ' + hu,
        angle + ' · ' + gradient,
      ];
}
function records() {
  const rows = [...el('records').querySelectorAll('fieldset')];
  const trips: ReturnType<typeof trip>[] = [];
  let bad = false;
  rows.forEach((row, i) => {
    const [name, x, y] = row.querySelectorAll('input'),
      p = row.querySelector('p')!;
    row.querySelector('legend')!.textContent = 'Fill-up ' + (i + 1);
    row
      .querySelector('button')!
      .setAttribute('aria-label', 'Remove fill-up ' + (i + 1));
    p.textContent = '';
    if (!x.value && !y.value && !name.value.trim()) return;
    try {
      const t = trip(
        read(x.value, 'distance'),
        read(y.value, 'fuel volume', true),
      );
      trips.push(t);
      p.textContent =
        (name.value || 'Trip ' + (i + 1)) +
        ' · ' +
        t.uk.show(places()) +
        ' UK MPG';
    } catch (e) {
      bad = true;
      p.textContent = error(e);
    }
  });
  if (bad || !trips.length)
    return text('average', bad ? 'Complete or remove partial fill-ups.' : '');
  const t = combined(trips);
  text(
    'average',
    t.miles.full() +
      ' miles · ' +
      t.litres.full() +
      ' litres · Combined ' +
      t.uk.show(places()) +
      ' UK MPG',
  );
}
function mpg() {
  const convert = !!idx('mode'),
    rev = convert && reverse,
    d = places();
  show('journey', !convert);
  show('conversion', convert);
  show('presets', convert);
  show('fuel-options', !convert);
  show('difference', convert);
  show('readings', odometer);
  field('amount', !odometer);
  el('odo').setAttribute('aria-pressed', String(odometer));
  text('odo', odometer ? 'Use direct distance' : 'Use odometer readings');
  label('mpg-input', reverse ? 'US MPG' : 'UK MPG');
  const grid = chart(id, d, rev);
  table(grid, -1);
  records();
  let t: ReturnType<typeof trip>;
  if (convert) {
    if (generated) set('mpg-input', generated.show(d, false));
    const x = generated ?? num('mpg-input', 'MPG');
    t = economy(x, rev);
    next = rev ? t.uk : t.us;
    selectPreset(mileages.some((n) => !x.minus(n).n) ? x.show(0, false) : '');
    steps(
      x.show(d) +
        ' ' +
        (rev ? 'US' : 'UK') +
        ' MPG × ' +
        (rev ? '4.54609 ÷ 3.785411784' : '3.785411784 ÷ 4.54609') +
        ' ≈ ' +
        next.show(d) +
        (rev ? ' UK' : ' US') +
        ' MPG. Both rates describe the same distance per litre.',
    );
  } else {
    const distance = odometer
      ? num('end', 'ending mileage').minus(num('start', 'starting mileage'))
      : num('amount', 'distance');
    if (distance.n < 0n)
      throw Error('Ending mileage must be at least the starting mileage.');
    const fuel = num('fuel', 'fuel used', true),
      du = val('distance-unit'),
      fu = val('fuel-unit');
    t = trip(distance, fuel, du, fu);
    steps(
      'How we calculated your MPG',
      ...(odometer
        ? [
            val('end') +
              ' − ' +
              val('start') +
              ' = ' +
              distance.full() +
              ' ' +
              du,
          ]
        : []),
      ...(du === 'km'
        ? [distance.full() + ' km ÷ 1.609344 ≈ ' + t.miles.show(d) + ' miles']
        : []),
      ...(fu === 'litres'
        ? []
        : [
            fuel.full() +
              ' ' +
              fu +
              ' × ' +
              (fu === 'UK gallons' ? '4.54609' : '3.785411784') +
              ' = ' +
              t.litres.full() +
              ' litres',
          ]),
      '1. A UK gallon contains 4.54609 litres. ' +
        t.litres.full() +
        ' ÷ 4.54609 ≈ ' +
        t.litres.over('4.54609').show(d) +
        ' UK gallons.',
      '2. Divide miles by gallons using unrounded values. ' +
        t.miles.show(d) +
        ' ÷ (' +
        t.litres.full() +
        ' ÷ 4.54609) ≈ ' +
        t.uk.show(d) +
        ' MPG.',
    );
    optional('spend', () => {
      if (!val('pence')) return '';
      const c = fuelCost(t, num('pence', 'fuel price'));
      return (
        'Total cost ' +
        money(c.total) +
        (c.perMile
          ? ' · ' +
            c.perMile.show(d) +
            'p per mile · ' +
            c.perKm!.show(d) +
            'p per km · ' +
            money(c.perMile) +
            ' per 100 miles'
          : ' · No distance travelled.')
      );
    });
  }
  table(
    grid,
    mileages.findIndex((n) => !(rev ? t.us : t.uk).minus(n).n),
  );
  const per = t.per100
    ? t.per100.show(d) + ' L/100 km'
    : 'L/100 km undefined at zero distance';
  text(
    'units',
    (convert ? '' : t.us.show(d) + ' US MPG · ') +
      t.kpl.show(d) +
      ' km/L' +
      (convert ? ' · ' + t.mpl.show(d) + ' miles per litre · ' + per : ''),
  );
  return convert
    ? [
        'Equivalent MPG',
        next!.show(d) + (rev ? ' UK' : ' US') + ' MPG',
        rev ? 'US to UK' : 'UK to US',
      ]
    : [
        'UK miles per gallon',
        t.uk.show(d) + ' MPG',
        (odometer ? t.miles.show(d) + ' miles · ' : '') +
          t.mpl.show(d) +
          ' miles per litre · ' +
          per,
      ];
}
const heading = [...el('copy').parentNode!.childNodes].find(
  (n) => n.nodeType === 3 && n.textContent?.trim(),
);
const copy = el('copy') as HTMLButtonElement;
let timer = 0,
  copied = 0,
  clipboard = '';
function render() {
  selectPreset('');
  next = undefined;
  clipboard = '';
  clearTimeout(timer);
  clearTimeout(copied);
  copy.querySelector('span')!.textContent = 'Copy';
  text('fallback', '');
  text('status', '');
  text('error', '');
  show('error', false);
  text('announcement', '');
  try {
    const [title, main, detail] = { rental, portion, rise, ukMpg: mpg }[id]();
    if (heading) heading.textContent = title;
    text('result', main);
    text('detail', detail);
    clipboard =
      id === 'ukMpg' && !idx('mode') ? main.replace('MPG', 'UK MPG') : main;
    timer = window.setTimeout(
      () => text('announcement', title + ' ' + main),
      300,
    );
  } catch (e) {
    for (const k of [
      'result',
      'detail',
      'steps',
      'assumed',
      'balance',
      'rates',
      'units',
      'spend',
      'purchases',
    ])
      text(k, '');
    if (id === 'rise') show('diagram', false);
    if (id === 'portion') {
      try {
        num('portion', 'portion size', true);
      } catch {
        show('planner-chart', false);
        text('basis', 'Enter a valid portion to see the chart.');
      }
    }
    document
      .querySelectorAll('#planner-chart [aria-current]')
      .forEach((r) => r.removeAttribute('aria-current'));
    text('error', error(e));
    show('error', true);
  }
  copy.disabled = !clipboard;
  if (el('swap')) input('swap').disabled = !next;
}
function chooseFood() {
  const food = foods[+val('food')];
  set('portion', food ? String(food.g) : '');
  set('pack', '');
  set('pack-price', '');
}
function addRow() {
  el('records').append(
    (el('row') as HTMLTemplateElement).content.cloneNode(true),
  );
}
function reset() {
  root.querySelectorAll('input').forEach((i) => (i.value = i.defaultValue));
  root.querySelectorAll('select').forEach(
    (s) =>
      (s.selectedIndex = Math.max(
        0,
        [...s.options].findIndex((o) => o.defaultSelected),
      )),
  );
  root.querySelectorAll('details').forEach((d) => (d.open = false));
  byPercent = odometer = reverse = false;
  generated = undefined;
  if (id === 'ukMpg') {
    el('records').replaceChildren();
    addRow();
    addRow();
  }
  render();
  input('amount').focus();
}
root.addEventListener('input', (e) => {
  const key = (e.target as HTMLElement).id;
  if (key === 'food') chooseFood();
  if (key === 'unit') {
    set('pack', '');
    set('pack-price', '');
  }
  if (key === 'mpg-input') generated = undefined;
  if (key === 'deposit' || key === 'percent') byPercent = key === 'percent';
  render();
});
root.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b) return;
  if (b === copy) {
    const value = clipboard;
    try {
      await navigator.clipboard.writeText(value);
      if (value !== clipboard) return;
      copy.querySelector('span')!.textContent = 'Copied';
      text('status', '✓');
      copied = window.setTimeout(() => {
        copy.querySelector('span')!.textContent = 'Copy';
        text('status', '');
      }, 2000);
    } catch {
      text('fallback', 'Select and copy the result above.');
    }
    return;
  }
  if (b.id === 'reset') return reset();
  if (b.id === 'swap' && next) {
    generated = next;
    reverse = !reverse;
    input('mpg-input').focus();
  }
  if (b.id === 'odo') odometer = !odometer;
  if (b.id === 'add') {
    addRow();
    el('records')
      .querySelector<HTMLElement>('fieldset:last-child input')!
      .focus();
  }
  if (b.hasAttribute('data-remove')) {
    b.closest('fieldset')!.remove();
    el('add').focus();
  }
  if (b.dataset.preset) {
    if (id === 'portion') {
      set('food', b.dataset.preset);
      chooseFood();
    }
    if (id === 'rise') {
      set('mode', 'Find slope');
      set('amount', '1');
      set('run', b.dataset.preset.split(' : ')[1]);
      set('horizontal', val('vertical'));
    }
    if (id === 'ukMpg') {
      generated = undefined;
      set('mpg-input', b.dataset.preset);
    }
  }
  if (b.dataset.adjust)
    set(
      'amount',
      String(
        Math.max(
          1,
          Math.floor(Number(val('amount')) || 0) + Number(b.dataset.adjust),
        ),
      ),
    );
  if (b.hasAttribute('data-sign')) {
    const i = b.parentElement!.querySelector('input')!;
    i.value = /^[-−]/.test(i.value) ? i.value.slice(1) : '-' + i.value;
    i.focus();
  }
  render();
});
root.disabled = false;
if (id === 'ukMpg') {
  addRow();
  addRow();
}
render();
