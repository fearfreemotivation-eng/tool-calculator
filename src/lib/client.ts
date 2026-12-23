import { parse, fmt, splitStone, lbPerStone } from './convert';
import { quantities, spaced, suffix, swapLabel } from './display';
import {
  defaults,
  calculate,
  tables,
  labels,
  density,
  swapped,
  stoneFields,
} from './calculator';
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
  const scrolls = frame.scrollWidth > frame.clientWidth && !table.hidden;
  (frame.previousElementSibling as HTMLElement).hidden = !scrolls;
  if (scrolls) {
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
function update(refresh = false, editing = false) {
  revision++;
  clearCopy();
  clearTimeout(timer);
  const fluid = state.mode === 'fluid';
  const custom = state.food === 'Custom' && (id !== 'ounce' || fluid);
  const swap = get('swap');
  swap.title = swapLabel(state);
  swap.setAttribute('aria-label', swap.title);
  if (get('presets')) get('presets').hidden = state.reverse;
  if (get('density-help')) get('density-help').hidden = !custom;
  get('unit').textContent = labels(state);
  get('suffix').textContent = suffix(state);
  get('warning').hidden =
    state.food !== 'Wheat flour' || (id === 'ounce' && !fluid);
  reveal('fluid', 'region', fluid, 'mode');
  if (get('ingredients')) get('ingredients').hidden = !fluid && !custom;
  if (id === 'ounce') field('food').disabled = !fluid;
  reveal('density', 'custom', custom, id === 'ounce' ? 'food' : undefined);
  reveal('remainder', 'extra', state.reverse);
  if (id === 'stone') get('stone-help').textContent = state.reverse
    ? 'Tap Swap to start with pounds only.'
    : 'Tap Swap to start with stone and pounds.';
  choices.forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.food === state.food)),
  );
  const error = get('error');
  error.hidden = true;
  error.textContent = '';
  for (const input of document.querySelectorAll('#calculator input')) {
    input.removeAttribute('aria-invalid');
    if (input.id === 'custom')
      input.setAttribute('aria-describedby', 'density-help');
    else if (id === 'stone' && input.id === 'amount')
      input.setAttribute('aria-describedby', 'stone-help');
    else input.removeAttribute('aria-describedby');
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
    if (!editing) {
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
      field(target).setAttribute(
        'aria-describedby',
        target === 'custom' ? 'error density-help' : 'error',
      );
      get(target === 'custom' ? 'ingredients' : 'amount')
        .closest('.control-pair,.amount-row')!
        .after(error);
      error.textContent = (e as Error).message;
      error.hidden = false;
    }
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
      table.previousElementSibling!.textContent = editing
        ? ''
        : (e as Error).message;
    });
  }
}

const keys = [
  'raw',
  'extra',
  'food',
  'custom',
  'mode',
  'region',
  'volume',
] as const;
const amount = field('amount');
let generated = false;

function commit() {
  if (field('copy').disabled) {
    update(true);
    return;
  }
  if (id === 'stone' && state.reverse) {
    const { st, rest } = splitStone(calculate(state).value);
    if (
      parse(state.extra) >= lbPerStone ||
      !Number.isInteger(parse(state.raw)) ||
      Number(fmt(rest)) === lbPerStone
    ) {
      Object.assign(state, stoneFields(st, rest));
      generated = true;
      sync();
    }
  }
}
for (const key of keys) {
  const el = field(key === 'raw' ? 'amount' : key);
  if (!el) continue;
  const numeric = key === 'raw' || key === 'extra' || key === 'custom';
  el.addEventListener('input', () => {
    previous = undefined;
    if (key === 'raw' || key === 'extra') generated = false;
    state = { ...state, [key]: el.value };
    update(
      key !== 'raw' && key !== 'extra',
      numeric || (key === 'food' && el.value === 'Custom' && !state.custom),
    );
  });
  if (numeric) {
    el.addEventListener('blur', commit);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') commit();
    });
  }
}
choices.forEach(
  (b) =>
    (b.onclick = () => {
      previous = undefined;
      state.food = b.dataset.food!;
      update(true, b.dataset.food === 'Custom' && !state.custom);
    }),
);
function sync(editing = false) {
  for (const key of keys) {
    const el = field(key === 'raw' ? 'amount' : key);
    if (!el) continue;
    const raw = state[key];
    el.value =
      generated && (key === 'raw' || key === 'extra') ? fmt(parse(raw)) : raw;
  }
  update(true, editing);
}
get('reset').onclick = () => {
  previous = undefined;
  generated = false;
  state = defaults(id);
  sync();
};
// A blur error could shift Reset, Swap or a preset between pointerdown
// and click. Let the action commit the entry instead. Tab still validates.
get('calculator').addEventListener('pointerdown', (event) => {
  if (
    event.target instanceof Element &&
    event.target.closest('button') &&
    field('copy').disabled &&
    document.activeElement instanceof HTMLInputElement
  ) {
    event.preventDefault();
  }
});
get('swap').onclick = () => {
  if (field('copy').disabled) {
    update(true);
    return;
  }
  const original = { raw: state.raw, extra: state.extra };
  if (previous) {
    state = { ...state, ...previous, reverse: !state.reverse };
    previous = undefined;
    generated = false;
  } else {
    state = swapped(state);
    previous = original;
    generated = true;
  }
  sync();
};
for (const b of chips)
  b.onclick = () => {
    if (state.reverse) return;
    previous = undefined;
    generated = false;
    state.raw = b.dataset.preset!;
    sync();
  };
if (get('sign'))
  get('sign').onclick = () => {
    previous = undefined;
    const raw = state.raw.trim();
    state.raw = /^[-−]/.test(raw) ? raw.slice(1) : '-' + raw.replace(/^\+/, '');
    sync(!raw || raw === '-' || raw === '−');
  };

// Keep the decimal keypad open while inserting the two characters it lacks.
for (const button of document.querySelectorAll<HTMLButtonElement>(
  '[data-insert]',
)) {
  button.onpointerdown = (e) => e.preventDefault();
  button.onclick = () => {
    amount.focus({ preventScroll: true });
    amount.setRangeText(
      button.dataset.insert!,
      amount.selectionStart!,
      amount.selectionEnd!,
      'end',
    );
    amount.dispatchEvent(new Event('input', { bubbles: true }));
  };
}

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

(get('calculator') as HTMLFieldSetElement).disabled = false;
