import { absoluteZero, fahrenheitRatio, fmt, temperature } from './convert';
import {exact} from './exact';

// Compare the original swapped input to the row using the exact F/K equation.
// This avoids treating a nearby value rounded to the same two digits as a match.
export function matchesTemperature(value:number,row:number,reverse:boolean,original?:string){
  if(!Number.isFinite(value))return false;
  if(original===undefined)return value===row;
  const raw=original.trim().replace('−','-').replace(/^\+/,'');
  const f=reverse?raw:String(row);
  const k=reverse?String(row):raw;
  const offset=exact(-absoluteZero);
  const shifted=f.startsWith('-')?offset.minus(f.slice(1)):offset.plus(f);
  const left=shifted.times(fahrenheitRatio.numerator);
  const right=exact(k.replace(/^-/,'')).times(fahrenheitRatio.denominator);
  return left.n*right.d===right.n*left.d;
}

export const temperatureText = (value: string) => value.replace(/^-/, '−');

export const kelvinPresets = [0, 273.15, 293.15, 300, 373.15];
export const direction = (reverse: boolean) =>
  reverse ? 'Kelvin to Fahrenheit' : 'Fahrenheit to Kelvin';
export const heatTitle = (reverse: boolean) => direction(reverse) + ' conversion chart';
export const heatFormula = (reverse: boolean) => reverse
  ? '°F = (K − 273.15) × 9/5 + 32'
  : 'K = (°F − 32) × 5/9 + 273.15';

export function heatSteps(input: number, reverse: boolean) {
  const { f, k, c } = temperature(input, reverse);
  const first = reverse ? c : f - 32;
  const second = reverse ? c * 9 / 5 : c;
  const last = reverse ? f : k;
  const number = (n: number) => temperatureText(fmt(n));
  const operand = (n: number) => n < 0 ? '(' + number(n) + ')' : number(n);
  // Ignore binary floating-point noise when deciding whether to show ≈.
  const relation = (a: number, b: number) => [a, b].some(n =>
    Math.abs(Number(fmt(n)) - n) > 1e-12) ? ' ≈ ' : ' = ';
  const offset = reverse ? '273.15' : '32';
  const add = reverse ? '32' : '273.15';
  return [
    ['Subtract ' + offset, number(input) + ' − ' + offset + relation(input, first) + number(first) + (reverse ? ' °C' : '')],
    [reverse ? 'Multiply by 9/5' : 'Convert to Celsius',
      operand(first) + (reverse ? ' × 9/5' : ' × 5/9') + relation(first, second) + number(second) + (reverse ? '' : ' °C')],
    ['Add ' + add, number(second) + ' + ' + add + relation(second, last) + number(last) + (reverse ? ' °F' : ' K')],
  ];
}
