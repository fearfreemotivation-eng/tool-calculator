import { defaults, calculate, tables, labels } from './calculator';
import type { Id } from '../config';

const get = (id: string) => document.getElementById(id)!;
const field = (id: string) => get(id) as HTMLInputElement;
const id = get('calculator').dataset.id as Id;
let state = defaults(id);
// Preserve the original entry (including fractions) on an immediate return trip.
let previous: Pick<typeof state, 'raw' | 'extra'> | undefined;
const choices = document.querySelectorAll<HTMLButtonElement>('[data-food]');
function update(refresh = false) {
  previous = undefined;
  const fluid = state.mode === 'fluid';
  get('unit').textContent = labels(state);
  get('warning').hidden =
    state.food !== 'Wheat flour' || (id === 'ounce' && !fluid);
  if (get('fluid')) get('fluid').hidden = !fluid;
  if (get('density'))
    get('density').hidden =
      state.food !== 'Custom' || (id === 'ounce' && !fluid);
  if (get('remainder')) get('remainder').hidden = !state.reverse;
  if (get('quick'))
    get('quick').textContent =
      id === 'heat' ? '°F' : fluid ? state.region : state.mode;
  choices.forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.food === state.food)),
  );
  get('status').textContent = '';
  try {
    const out = calculate(state);
    get('result').textContent = out.main;
    get('detail').textContent = out.detail;
    field('copy').disabled = false;
  } catch (e) {
    get('result').textContent = (e as Error).message;
    get('detail').textContent = '';
    field('copy').disabled = true;
  }
  if (!refresh) return;
  const box = document.querySelectorAll('table');
  try {
    tables(state).forEach(({ headers, rows }, i) => {
      const table = box[i];
      table.hidden = false;
      table.previousElementSibling!.textContent =
        state.food === 'Custom' && (id !== 'ounce' || fluid)
          ? 'Custom density · ' +
            state.custom +
            (id === 'liquid' ? ' kg/L' : ' g/ml')
          : '';
      [headers, ...rows].forEach((cells, j) => {
        const row = table.rows[j];
        row.replaceChildren(
          ...cells.map((text, k) => {
            const cell = document.createElement(j && k ? 'td' : 'th');
            cell.textContent = text;
            return cell;
          }),
        );
      });
    });
  } catch (e) {
    box.forEach((table) => {
      table.hidden = true;
      table.previousElementSibling!.textContent = (e as Error).message;
    });
  }
}
for (const key of [
  'raw',
  'extra',
  'food',
  'custom',
  'mode',
  'region',
  'volume',
] as const) {
  const el = field(key === 'raw' ? 'amount' : key);
  el?.addEventListener('input', () => {
    state = { ...state, [key]: el.value };
    update(key !== 'raw' && key !== 'extra');
  });
}
choices.forEach(
  (b) =>
    (b.onclick = () => {
      state.food = b.dataset.food!;
      update(true);
    }),
);
function sync() {
  for (const key of [
    'raw',
    'extra',
    'food',
    'custom',
    'mode',
    'region',
    'volume',
  ] as const) {
    const el = field(key === 'raw' ? 'amount' : key);
    if (el) el.value = state[key];
  }
  update(true);
}
get('reset').onclick = () => {
  state = defaults(id);
  sync();
};
get('swap').onclick = () => {
  const original = { raw: state.raw, extra: state.extra };
  if (previous) {
    Object.assign(state, previous);
  } else
    try {
      const out = calculate(state);
      state.raw = out.value.toLocaleString('en-GB', {
        useGrouping: false,
        maximumSignificantDigits: 17,
      });
      state.extra = (out.extra ?? 0).toLocaleString('en-GB', {
        useGrouping: false,
        maximumSignificantDigits: 17,
      });
    } catch {
      state.raw = '';
      state.extra = '0';
    }
  state.reverse = !state.reverse;
  sync();
  if (!field('copy').disabled) previous = original;
};
document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach(
  (b) =>
    (b.onclick = () => {
      state.reverse = false;
      state.raw = b.dataset.preset!;
      sync();
    }),
);
if (get('sign'))
  get('sign').onclick = () => {
    state.raw = state.raw.startsWith('-')
      ? state.raw.slice(1)
      : '-' + state.raw;
    sync();
  };
get('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(get('result').textContent!);
    get('status').textContent = 'Copied';
  } catch {
    get('status').textContent = 'Select the result to copy it manually.';
  }
};
