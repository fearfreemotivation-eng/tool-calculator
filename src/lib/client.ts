import { parse } from './convert';
import { quantities, spaced, suffix } from './display';
import { defaults, calculate, tables, labels, density } from './calculator';
import type { Id } from '../config';

const get = (id: string) => document.getElementById(id)!;
const field = (id: string) => get(id) as HTMLInputElement;
const id = get('calculator').dataset.id as Id;
let state = defaults(id);
// Preserve the original entry (including fractions) on an immediate return trip.
let previous: Pick<typeof state, 'raw' | 'extra'> | undefined;
const choices = document.querySelectorAll<HTMLButtonElement>('[data-food]');

const chips = [
  ...document.querySelectorAll<HTMLButtonElement>('[data-preset]'),
];
const wide = matchMedia('(min-width:40rem)');
function orderPresets() {
  if (id !== 'ounce') return;
  const focus = document.activeElement;
  const order = wide.matches
    ? [...chips].sort(
        (a, b) => Number(a.dataset.preset) - Number(b.dataset.preset),
      )
    : chips;
  for (const chip of order) chip.parentElement!.append(chip);
  if (focus instanceof HTMLButtonElement && chips.includes(focus))
    focus.focus({ preventScroll: true });
}
wide.onchange = orderPresets;
orderPresets();

const box = document.querySelectorAll('table');
function overflow(table: HTMLTableElement) {
  const frame = table.parentElement!;
  if (frame.scrollWidth > frame.clientWidth) {
    frame.tabIndex = 0;
    frame.setAttribute('role', 'region');
    frame.setAttribute(
      'aria-labelledby',
      table.getAttribute('aria-labelledby')!,
    );
  } else
    for (const name of ['tabindex', 'role', 'aria-labelledby'])
      frame.removeAttribute(name);
}
box.forEach((table) => {
  const observer = new ResizeObserver(() => overflow(table));
  observer.observe(table.parentElement!);
  observer.observe(table);
});
document.fonts.ready.then(() => box.forEach(overflow));

function reveal(
  wrapper: string,
  control: string,
  show: boolean,
  partner?: string,
) {
  if (!get(wrapper)) return;
  get(wrapper).hidden = !show;
  field(control).disabled = !show;
  if (partner) get(partner).parentElement!.dataset.span = show ? '' : 'full';
}
let timer = 0,
  feedback = 0,
  revision = 0;
function clearCopy() {
  clearTimeout(feedback);
  get('status').textContent = '';
  get('fallback').textContent = '';
  get('copy').classList.remove('copied');
}
function update(refresh = false) {
  previous = undefined;
  revision++;
  clearCopy();
  clearTimeout(timer);
  const fluid = state.mode === 'fluid';
  const custom = state.food === 'Custom' && (id !== 'ounce' || fluid);
  get('unit').textContent = labels(state);
  get('suffix').textContent = suffix(state);
  get('warning').hidden =
    state.food !== 'Wheat flour' || (id === 'ounce' && !fluid);
  reveal('fluid', 'region', fluid, 'mode');
  if (get('ingredients')) get('ingredients').hidden = !fluid && !custom;
  if (id === 'ounce') field('food').disabled = !fluid;
  reveal('density', 'custom', custom, id === 'ounce' ? 'food' : undefined);
  reveal('remainder', 'extra', state.reverse);
  choices.forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.food === state.food)),
  );
  const error = get('error');
  error.hidden = true;
  error.textContent = '';
  for (const input of document.querySelectorAll('#calculator input')) {
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
  }
  const result = get('result');
  result.replaceChildren();
  let n = NaN;
  try {
    const out = calculate(state);
    n = parse(state.raw, id === 'ounce');
    quantities(out.main).forEach(({ digits, unit }, i) => {
      const group = document.createElement('span'),
        small = document.createElement('small');
      small.textContent = '\u00a0' + unit;
      group.append(digits, small);
      if (i) result.append(' ');
      result.append(group);
    });
    get('detail').textContent = spaced(out.detail);
    field('copy').disabled = false;
    timer = window.setTimeout(
      () =>
        (get('announcement').textContent = [
          labels(state),
          out.main,
          out.detail,
        ].join(', ')),
      300,
    );
  } catch (e) {
    field('copy').disabled = true;
    get('detail').textContent = '';
    get('announcement').textContent = '';
    let target = 'amount';
    try {
      const amount = parse(state.raw, id === 'ounce');
      if (custom) {
        target = 'custom';
        density(state);
        target = 'amount';
      }
      if (id === 'stone' && state.reverse && amount >= 0) target = 'extra';
    } catch {
      /* The first failing field owns the message. */
    }
    field(target).setAttribute('aria-invalid', 'true');
    field(target).setAttribute('aria-describedby', 'error');
    get(target === 'custom' ? 'ingredients' : 'amount')
      .closest('.control-pair,.amount-row')!
      .after(error);
    error.textContent = (e as Error).message;
    error.hidden = false;
  }
  const unit = suffix({ ...state, reverse: false });
  if (get('quick')) get('quick').textContent = unit;
  for (const b of chips) {
    b.setAttribute('aria-label', b.textContent + ' ' + unit);
    b.setAttribute(
      'aria-pressed',
      String(!state.reverse && n === Number(b.dataset.preset)),
    );
  }
  box.forEach((table, i) => {
    const compatible =
      state.volume === 'L' &&
      state.mode === 'oz' &&
      i === Number(state.reverse);
    for (const row of table.tBodies[0].rows) {
      if (compatible && n === Number(row.cells[0].textContent))
        row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
    }
  });
  if (!refresh) return;
  try {
    tables(state).forEach(({ headers, rows }, i) => {
      const table = box[i];
      table.hidden = false;
      table.dataset.columns = String(headers.length);
      table.style.setProperty('--outputs', String(headers.length - 1));
      table.previousElementSibling!.textContent =
        state.food === 'Custom' && (id !== 'ounce' || fluid)
          ? 'Custom density · ' +
            spaced(state.custom + (id === 'liquid' ? ' kg/L' : ' g/ml'))
          : '';
      [headers, ...rows].forEach((cells, j) => {
        const row = table.rows[j];
        row.replaceChildren(
          ...cells.map((text, k) => {
            const cell = document.createElement(j && k ? 'td' : 'th');
            if (cell instanceof HTMLTableCellElement && (!j || !k))
              cell.scope = j ? 'row' : 'col';
            cell.textContent = spaced(text);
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
  const at = revision;
  clearCopy();
  try {
    await navigator.clipboard.writeText(calculate(state).main);
    if (at !== revision) return;
    get('copy').classList.add('copied');
    get('status').textContent = 'Copied';
    feedback = window.setTimeout(clearCopy, 2000);
  } catch {
    if (at === revision)
      get('fallback').textContent = 'Select the result to copy it manually.';
  }
};
