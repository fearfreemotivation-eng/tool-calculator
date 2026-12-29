import { applyAmount } from './prefill';
import { stoneSteps, stonePresets, poundPresets, stoneReading, stoneTitle, stoneChartHelp, WeightError } from './stone';
import { matchesTemperature, direction, heatFormula, heatSteps, heatTitle, kelvinPresets, temperatureText } from './heat';
import './tableOverflow';
import { exact } from './exact';
import { chartTitle, foodNotes, jugNumber } from './jug';
import { parse, fmt } from './convert';
import { amountHelp, ounceChart, ounceHelp, quantities, spaced, suffix, swapLabel } from './display';
import {
  defaults, presets,
  calculate,
  tables,
  labels,
  density,
  swapped,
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
const disclosure = get('show-steps');
function showSteps(open: boolean) {
  disclosure.setAttribute('aria-expanded', String(open));
  disclosure.textContent = open ? 'Hide calculation' : 'Show calculation';
  get('steps').hidden = !open;
}
if (disclosure) disclosure.onclick = () => {
  showSteps(!!get('steps').hidden);
  if (!get('steps').hidden) renderSteps(parse(state.raw));
};

function renderSteps(n: number) {
  if (id === 'stone') {
    const lines = stoneSteps(state);
    get('steps').replaceChildren(...lines.map((line, i) => {
      const p = document.createElement('p');
      if (i === lines.length - 1) p.className = 'font-semibold mt-2';
      p.textContent = spaced(line);
      return p;
    }));
    return;
  }
  const { reverse } = state;
  const label = document.createElement('strong');
  label.textContent = direction(reverse) + ' formula';
  const formula = document.createElement('p');
  formula.textContent = heatFormula(reverse);
  const list = document.createElement('ol');
  list.className = 'list-decimal pl-5';
  for (const [heading, line] of heatSteps(n, reverse)) {
    const item = document.createElement('li');
    item.className = 'mt-2';
    const title = document.createElement('strong');
    title.textContent = heading;
    const arithmetic = document.createElement('p');
    arithmetic.textContent = spaced(line);
    item.append(title, arithmetic);
    list.append(item);
  }
  get('steps').replaceChildren(label, formula, list);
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
  if (id === 'heat') {
    get('sign').hidden = get('amount-help').hidden = state.reverse;
    if (refresh) {
      const title = heatTitle(state.reverse);
      get('caption-0').textContent = title;
      get('chart-link').textContent = title + ' ↓';
      const values = state.reverse ? kelvinPresets : presets.heat!;
      chips.forEach((chip, i) => {
        chip.dataset.preset = String(values[i]);
        chip.textContent = temperatureText(String(values[i]));
      });
    }
  } else if (id === 'stone' && refresh) {
    const title = stoneTitle(state.reverse);
    get('caption-0').textContent = title;
    get('chart-help').textContent = stoneChartHelp(state.reverse);
    get('chart-link').textContent = title.replace(' conversion', '') + ' ↓';
    const values = state.reverse ? stonePresets : poundPresets;
    chips.forEach((chip, i) => {
      chip.dataset.preset = String(values[i]);
      chip.textContent = values[i] + ' ' + suffix(state);
    });
    field('amount').inputMode = state.reverse ? 'numeric' : 'decimal';
  } else if (id === 'ounce') get('presets').hidden = state.reverse;
  if (get('density-help')) get('density-help').hidden = !custom;
  get('unit').textContent = labels(state);
  get('suffix').textContent = suffix(state);
  if (id === 'jug') {
    field('food').value = state.food;
    const note = foodNotes[state.food];
    get('warning').hidden = !note;
    get('warning').textContent = note ?? '';
    if (refresh) {
      const title = chartTitle(state.reverse);
      get('caption-0').textContent = title;
      get('chart-link').textContent = title + ' ↓';
    }
  } else if (id === 'ounce') {
    if (refresh) {
      get('mode-help').textContent = ounceHelp[state.mode];
      const link = get('chart-link');
      link.textContent = ounceChart(state) + ' ↓';
      link.setAttribute('href', state.reverse ? '#caption-1' : '#caption-0');
    }
    get('warning').hidden =
      state.food !== 'Wheat flour' || !fluid;
  }
  reveal('fluid', 'region', fluid, 'mode');
  if (get('ingredients')) get('ingredients').hidden = !fluid && !custom;
  if (id === 'ounce') field('food').disabled = !fluid;
  reveal('density', 'custom', custom, id === 'ounce' ? 'food' : undefined);
  reveal('remainder', 'extra', state.reverse);
  if (id === 'stone') {
    for (const name of ['amount', 'extra']) {
      const input = field(name);
      input.toggleAttribute('data-long', input.value.length > 5);
      input.toggleAttribute('data-wide', input.value.length > 11);
    }
  }
  const help = amountHelp(state);
  if (help) get('amount-help').textContent = help;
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
    else if (input.id === 'amount' && help)
      input.setAttribute('aria-describedby', 'amount-help');
    else input.removeAttribute('aria-describedby');
  }
  const result = get('result');
  result.replaceChildren();
  const secondary = get('secondary');
  if (secondary) secondary.hidden = true;
  let n = NaN;
  try {
    const out = calculate(state);
    n = parse(state.raw, id === 'ounce');
    if (id === 'stone') {
      field('copy-toggle').disabled = false;
      field('show-steps').disabled = false;
      if (state.reverse && 'rest' in out && out.rest !== '0') n = NaN;
    }
    if (disclosure) {
      get('working').hidden = false;
      if (!get('steps').hidden) renderSteps(n);
    }
    quantities(out.main).forEach(({ digits, unit }, i) => {
      const group = document.createElement('span'),
        small = document.createElement('small');
      small.textContent = '\u00a0' + unit;
      group.append(digits, small);
      if (i) result.append(' ');
      result.append(group);
    });
    if (secondary) {
      secondary.textContent = spaced(out.secondary ?? '');
      secondary.hidden = !out.secondary;
    }
    get('detail').textContent = spaced(out.detail);
    field('copy').disabled = false;
    timer = window.setTimeout(
      () =>
        (get('announcement').textContent = [
          labels(state),
          out.main,
          ...(out.secondary ? [out.secondary] : []),
          out.detail,
        ].join(', ')),
      300,
    );
  } catch (e) {
    field('copy').disabled = true;
    get('detail').textContent = '';
    get('announcement').textContent = '';
    if (disclosure) {
      get('steps').replaceChildren();
      if (id === 'stone') {
        field('copy-toggle').disabled = true;
        field('show-steps').disabled = true;
      } else get('working').hidden = true;
    }
    if (id === 'stone' && editing && state.raw.trim()) {
      timer = window.setTimeout(() => update(), 260);
    }
    if (!editing || (id === 'heat' && !/^[+−-]?\.?$/.test(state.raw.trim()))) {
      let target = 'amount';
      try {
        parse(state.raw, id === 'ounce');
        if (custom) {
          target = 'custom';
          density(state);
          target = 'amount';
        }
      } catch {
        /* The first failing field owns the message. */
      }
      if (e instanceof WeightError) target = e.field;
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
  const matches = (value: number) => {
    if (id === 'heat') return matchesTemperature(n, value, state.reverse, previous?.raw);
    if (id !== 'jug' || !Number.isFinite(n)) return n === value;
    // Compare the typed decimal to the chart equation, before division rounds it.
    const typed = exact((previous?.raw ?? state.raw).trim().replace(/^[+−-]/, ''));
    if (!previous) return typed.minus(value).n === 0n;
    const factor = state.food === 'Custom'
      ? exact(state.custom.trim().replace(/^\+/, '')) : exact(density(state));
    return (state.reverse ? typed.minus(factor.times(value)) : typed.times(factor).minus(value)).n === 0n;
  };
  const unit = suffix(id === 'heat' ? state : { ...state, reverse: false });
  if (get('quick')) get('quick').textContent = unit;
  for (const b of chips) {
    if (id !== 'stone') b.setAttribute('aria-label', b.textContent + ' ' + unit);
    b.setAttribute(
      'aria-pressed',
      String((id === 'heat' || id === 'stone' || !state.reverse) && matches(Number(b.dataset.preset))),
    );
  }
  box.forEach((table, i) => {
    if (refresh && (id === 'heat' || id === 'stone' || id === 'jug')) return;
    const compatible =
      state.volume === 'L' &&
      state.mode === 'oz' &&
      i === (id === 'jug' || id === 'heat' || id === 'stone' ? 0 : Number(state.reverse));
    for (const row of table.tBodies[0].rows) {
      if (compatible && matches(Number(id === 'heat' ? row.cells[0].dataset.value : row.cells[0].textContent)))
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
      if (id === 'stone') {
        const body = table.tBodies[0];
        while (body.rows.length > rows.length) body.deleteRow(-1);
        while (body.rows.length < rows.length) body.insertRow();
      }
      [headers, ...rows].forEach((cells, j) => {
        const row = table.rows[j];
        if (id === 'stone' && j) {
          if (n === Number(cells[0])) row.setAttribute('aria-current', 'true');
          else row.removeAttribute('aria-current');
        }
        row.replaceChildren(
          ...cells.map((text, k) => {
            const cell = document.createElement(j && k ? 'td' : 'th');
            if (cell instanceof HTMLTableCellElement && (!j || !k))
              cell.scope = j ? 'row' : 'col';
            if (id === 'heat' && j && !k) cell.dataset.value = text;
            cell.textContent = id === 'heat' ? temperatureText(text) : spaced(text);
            return cell;
          }),
        );
      });
      if (id === 'heat' || id === 'jug') {
        for(const row of table.tBodies[0].rows){
          if(matches(Number(rows[row.sectionRowIndex][0])))row.setAttribute('aria-current','true');
          else row.removeAttribute('aria-current');
        }
      }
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
      generated && (key === 'raw' || key === 'extra') ? (id === 'jug' ? jugNumber(parse(raw)) : fmt(parse(raw))) : raw;
  }
  update(true, editing);
}
get('reset').onclick = () => {
  previous = undefined;
  generated = false;
  if (disclosure) showSteps(false);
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
    if (id === 'stone') {
      previous = undefined;
      state = { ...state, reverse: !state.reverse, raw: '', extra: '0' };
      sync(true);
      amount.focus();
    } else update(true);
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
    generated = id !== 'stone';
  }
  sync();
};
for (const b of chips)
  b.onclick = () => {
    if (state.reverse && id !== 'heat' && id !== 'stone') return;
    previous = undefined;
    generated = false;
    state.raw = b.dataset.preset!;
    if (id === 'stone') state.extra = '0';
    sync();
  };
if (get('sign'))
  get('sign').onclick = () => {
    previous = undefined;
    generated = false;
    const raw = state.raw.trim();
    state.raw = /^[-−]/.test(raw) ? raw.slice(1) : '-' + raw.replace(/^\+/, '');
    amount.focus({ preventScroll: true });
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

get('copy').onclick = () => copyValue(calculate(state).main);
async function copyValue(value: string) {
  const at = ++revision;
  clearCopy();
  try {
    await navigator.clipboard.writeText(value);
    if (at !== revision) return;
    get('copy').classList.add('copied');
    get('status').textContent = 'Copied';
    feedback = window.setTimeout(clearCopy, 2000);
  } catch {
    if (at !== revision) return;
    if (id !== 'stone') {
      get('fallback').textContent = 'Select the result to copy it manually.';
      return;
    }
    const manual = document.createElement('input');
    manual.readOnly = true;
    manual.value = value;
    manual.setAttribute('aria-label', 'Value to copy manually');
    get('fallback').replaceChildren('Copy this value manually.', manual);
    manual.focus();
    manual.select();
  }
}

if (id === 'stone') {
  const toggle = field('copy-toggle');
  const list = get('copy-list');
  const options = [...list.querySelectorAll('button')];
  function menu(open: boolean) {
    list.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.onclick = () => menu(!!list.hidden);
  get('copy-options').onkeydown = event => {
    if (event.key === 'Escape') {
      menu(false);
      toggle.focus();
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      menu(true);
      const i = options.indexOf(document.activeElement as HTMLButtonElement);
      const next = event.key === 'ArrowDown' ? i + 1 : i <= 0 ? options.length - 1 : i - 1;
      options[next % options.length].focus();
    }
  };
  for (const option of options) {
    option.onclick = () => {
      menu(false);
      toggle.focus();
      const part = option.dataset.part as 'st' | 'rest' | 'decimal';
      copyValue(stoneReading(state)[part]);
    };
  }
  // Close after a pointer click so collapsing the panel cannot move its target.
  for (const event of ['click', 'focusin'])
    document.addEventListener(event, e => {
      if (e.type === 'focusin' && !(e.target as Element).matches(':focus-visible')) return;
      if (!get('copy-options').contains(e.target as Node)) menu(false);
    });
}

(get('calculator') as HTMLFieldSetElement).disabled = false;

applyAmount();
