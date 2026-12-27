import { parse } from './convert';
import { decimal, type Entry } from './measure';
import { exact, type Exact } from './exact';
export const cmPerInch = 2.54;
export function feetInches(ft: number, inches: number) {
  if (!Number.isInteger(ft) || ft < 0)
    throw Error('Enter whole feet of zero or more.');
  if (!Number.isFinite(inches) || inches < 0)
    throw Error('Enter zero or more inches.');
  return ft * 12 + inches;
}
export const heightPair = (raw: string) =>
  /^\s*(\d+)\s*['′]\s*(\d+(?:\.\d+)?)\s*["″]\s*$/.exec(raw);
type Input = Pick<Entry, 'mode' | 'raw' | 'extra'>;

function amount(raw: string) {
  if (parse(raw) < 0) throw Error('Enter a height of zero or more.');
  return exact(raw.trim().replace(/^\+/, ''));
}

export function heightInches({mode,raw,extra}: Input) {
  const pair = heightPair(raw);
  const n = amount(pair?.[1] ?? raw);
  let inches = n;
  if (pair || mode === 'pair') {
    if (n.n % n.d) throw Error('Enter whole feet of zero or more.');
    inches = n.times(12).plus(amount(pair?.[2] ?? (extra.trim() || '0')));
  } else if (mode === 'cm') inches = n.over(cmPerInch);
  else if (mode === 'm') inches = n.times(100).over(cmPerInch);
  else if (mode === 'ft') inches = n.times(12);
  if (!inches.n) throw Error('Height must be greater than zero.');
  if (!Number.isFinite(Number(inches.times(cmPerInch).show(3,false))))
    throw Error('Try a smaller height.');
  return inches;
}

function inUnit(inches: Exact, mode: string) {
  if (mode === 'cm') return inches.times(cmPerInch);
  if (mode === 'm') return inches.times(cmPerInch).over(100);
  if (mode === 'ft') return inches.over(12);
  return inches;
}

export function heightFields(inches: Exact, mode: string, carry = false): Input {
  if (mode !== 'pair') {
    const digits = mode === 'ft' ? 4 : mode === 'm' ? 5 : mode === 'cm' ? 3 : 2;
    return {mode, raw: inUnit(inches,mode).show(digits,false), extra:'0'};
  }
  let feet = inches.over(12).floor();
  const rest = inches.minus(feet * 12n);
  // Carried manual inches retain every decimal. Generated fields are display values.
  let extra = carry ? rest.full(false) : rest.show(2,false);
  if (extra === '12') {
    feet++;
    extra = '0';
  }
  return {mode, raw:String(feet), extra};
}

export function height(entry: Input, original?: Exact) {
  const mode = heightPair(entry.raw) ? 'pair' : entry.mode;
  const inches = original ?? heightInches(entry);
  const mixed = mode === 'pair';
  const pair = heightFields(inches,'pair');
  const cm = inUnit(inches,'cm').show(3) + ' cm';
  const metres = inUnit(inches,'m').show(5) + ' m';
  const total = inches.show(2) + ' in';
  const nearest = inches.plus('0.5').floor();
  const practical = nearest / 12n + '′' + nearest % 12n + '″';
  const secondary = !mixed && nearest && inches.n % inches.d
    ? 'Approximately ' + practical : '';
  const detail = mixed ? [metres, total] : mode === 'cm' ? [total, metres]
    : mode === 'm' ? [total, cm] : [cm, metres];
  const more = [];
  if (mode === 'ft') more.push(total);
  else more.push(inches.over(12).show(4) + ' ft (decimal)');
  if (nearest && inches.n % inches.d) more.push(nearest + ' in to the nearest inch');
  return {
    mode, inches, secondary, more: more.join(' · '), detail: detail.join(' · '),
    main: mixed ? cm : pair.raw + ' ft ' + pair.extra + ' in',
    key: inUnit(inches,mode).full(false),
    swap: mixed ? heightFields(inches,'cm') : pair,
  };
}

export const heightPresets = {cm:[150,160,170,175,180,185], pair:[60,64,66,68,70,72]};
export const heightTitles: Record<string,string> = {
  cm:'CM to Feet and Inches Conversion Chart',
  pair:'Feet and Inches to CM Conversion Chart',
  m:'Metres to Feet and Inches Conversion Chart',
  in:'Total Inches to CM Conversion Chart',
  ft:'Decimal Feet to CM Conversion Chart',
};
const imperial = (n: number) => Math.floor(n / 12) + ' ft ' + n % 12 + ' in';
export const heightTable = {
  headers: ['Feet and inches', 'Total inches', 'Centimetres (cm)'],
  rows: Array.from({length:40}, (_,i) => i + 50).map((n) => [
    imperial(n),
    String(n),
    decimal(n * cmPerInch, 2, true),
  ]),
};

export function heightRanges(mode: string) {
  const starts = mode === 'cm' || mode === 'm' ? [140,150,160,170,180,190]
    : mode === 'ft' ? [40,50,60] : [50,60,70,80];
  const unit = mode === 'pair' ? 'in' : mode;
  const scale = mode === 'm' ? 100 : mode === 'ft' ? 10 : 1;
  return starts.map(start => ({
    start, min:start / scale, max:(start + 10) / scale,
    label: mode === 'pair' ? imperial(start) + ' – ' + imperial(start + 9)
      : start / scale + '–' + (start + 9) / scale + ' ' + unit,
  }));
}

export function heightChart(mode: string, start: number) {
  const [pair, total, cm] = heightTable.headers;
  const headers = mode === 'pair' ? heightTable.headers : mode === 'in' ? [total,pair,cm]
    : mode === 'ft' ? ['Decimal feet',pair,cm] : [mode === 'm' ? 'Metres (m)' : cm,pair,total];
  const rows = Array.from({length:10}, (_,i) => {
    const n = start + i;
    if (mode === 'pair' || mode === 'in') {
      const row = heightTable.rows[n - 50];
      return mode === 'pair' ? row : [row[1],row[0],row[2]];
    }
    const raw = String(mode === 'm' ? n / 100 : mode === 'ft' ? n / 10 : n);
    const inches = heightInches({mode,raw,extra:''});
    const fields = heightFields(inches,'pair');
    return [raw, fields.raw + ' ft ' + fields.extra + ' in',
      mode === 'ft' ? inUnit(inches,'cm').show(3) : inches.show(2)];
  });
  return {headers, rows};
}
