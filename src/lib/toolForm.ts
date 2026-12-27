import type { Guide } from './guides';
export type Values = Record<string, string>;
export type Answer = {
  main: string;
  copy?: string;
  detail: string;
  key?: string;
  swap?: Values;
  event?: string;
  repeated?: boolean;
  countdown?: string;
  timer?: string;
  range?: string;
  upcoming?: string[][];
  cycle?: string[][];
  milestones?: string[][];
  special?: string[];
  note?: string;
  reference?: string;
  born?: string;
};
export type Field = {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  options?: Values;
  kind?: 'date' | 'numeric' | 'time' | 'fraction' | 'ingredient' | 'tabs';
  when?: Values;
};
export interface ToolForm {
  rows: Field[][];
  helper: string;
  presets?: Values;
  calculate: (values: Values, now: number) => Answer;
  table: { headers: string[]; rows: string[][] };
  guide: Guide;
}
export const places = (max: number, value: number): Field => ({
  id: 'places',
  label: 'Decimals',
  value: String(value),
  options: Object.fromEntries(
    Array.from({ length: max + 1 }, (_, n) => [n, String(n)]),
  ),
});
export const weightsAct = [
  'Weights and Measures Act 1985 · Schedule 1',
  'https://www.legislation.gov.uk/ukpga/1985/72/schedule/1',
];
export const initial = (form: ToolForm) =>
  Object.fromEntries(form.rows.flat().map((f) => [f.id, f.value]));
