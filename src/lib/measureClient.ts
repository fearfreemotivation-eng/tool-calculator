import './tableOverflow';
import type { MeasureId } from '../measureTools';
import type { Entry, Reading } from './measure';
import { read, fields, initialEntry, reference, rowKey } from './readings';
import { heightPair } from './height';
import { formulas } from './area';
import { quantities, spaced } from './display';

const get = (name: string) => document.getElementById(name)!;
const field = (name: string) => get(name) as HTMLInputElement;
const root = get('calculator') as HTMLFieldSetElement;
const id = root.dataset.id as MeasureId;
const amount = field('amount');
const extra = field('extra');
const copy = field('copy');
const controls = {
  raw: 'amount',
  mode: 'mode',
  places: 'places',
  unit: 'unit',
  second: 'second',
  quantity: 'quantity',
  extra: 'extra',
};
let entry = initialEntry(id);
let previous: Entry | undefined;
let reading: Reading | undefined = read[id](entry);
let announcement = 0,
  feedback = 0;

function clearCopy() {
  clearTimeout(feedback);
  get('status').textContent = '';
  get('fallback').textContent = '';
  copy.classList.remove('copied');
}
function render() {
  clearCopy();
  clearTimeout(announcement);
  const { mode } = entry;
  const [first, second, help] = fields(id, mode);
  get('first-label').textContent = first;
  get('second-label').textContent = second;
  get('amount-help').textContent = help;
  extra.closest<HTMLElement>('.dimension')!.hidden = !second;
  if (id === 'area') {
    get('unit').setAttribute('aria-label', first + ' unit');
    get('second').setAttribute('aria-label', second + ' unit');
    get('formula').textContent = formulas[mode];
    for (const path of root.querySelectorAll('[data-shape]'))
      path.toggleAttribute(
        'data-hidden',
        path.getAttribute('data-shape') !== mode,
      );
  }
  if (id === 'angle') {
    get('symbols').hidden = mode !== 'rad';
    get('presets').hidden = mode === 'rad';
  }
  const error = get('error');
  error.hidden = true;
  error.textContent = '';
  for (const input of root.querySelectorAll('input'))
    input.removeAttribute('aria-invalid');
  try {
    reading = read[id](entry);
  } catch (e) {
    reading = undefined;
    error.textContent = (e as Error).message;
    error.hidden = false;
    const target =
      document.activeElement instanceof HTMLInputElement
        ? document.activeElement
        : amount;
    target.setAttribute('aria-invalid', 'true');
  }
  copy.disabled = !reading;
  const result = get('result');
  result.replaceChildren();
  if (reading) {
    quantities(reading.main).forEach(({ digits, unit }, i) => {
      const span = document.createElement('span'),
        small = document.createElement('small');
      small.textContent = '\u00a0' + unit;
      span.append(digits, small);
      result.append(i ? ' ' : '', span);
    });
  }
  get('detail').textContent = spaced(reading?.detail ?? '');
  announcement = window.setTimeout(
    () =>
      (get('announcement').textContent = reading
        ? reading.main + ' ' + reading.detail
        : ''),
    300,
  );
  document.querySelectorAll('tbody tr').forEach((row, i) => {
    if (reading?.key === rowKey(id, reference[id].rows[i]))
      row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  });
  for (const button of root.querySelectorAll<HTMLElement>('[data-preset]'))
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.preset === reading?.key),
    );
}
function sync() {
  for (const key of Object.keys(controls) as (keyof Entry)[]) {
    const control = field(controls[key]);
    if (control) control.value = String(entry[key]);
  }
  render();
}
root.oninput = (event) => {
  previous = undefined;
  if (id === 'height' && event.target === amount) {
    const pair = heightPair(amount.value);
    if (pair) {
      entry = { ...entry, mode: 'pair', raw: pair[1], extra: pair[2] };
      sync();
      return;
    }
  }
  for (const key of Object.keys(controls) as (keyof Entry)[]) {
    const control = field(controls[key]);
    if (control)
      Object.assign(entry, {
        [key]: key === 'places' ? Number(control.value) : control.value,
      });
  }
  render();
};
get('reset').onclick = () => {
  previous = undefined;
  entry = initialEntry(id);
  sync();
};
if (get('swap'))
  get('swap').onclick = () => {
    if (previous) {
      entry = previous;
      previous = undefined;
    } else if (reading?.swap) {
      previous = entry;
      entry = { ...entry, ...reading.swap };
    } else {
      entry.mode =
        (
          {
            kg: 'st',
            lb: 'st',
            st: 'kg',
            pair: 'cm',
            deg: 'rad',
            rad: 'deg',
          } as Record<string, string>
        )[entry.mode] ?? 'pair';
      entry.raw = '';
      entry.extra = '0';
    }
    sync();
  };
if (get('sign'))
  get('sign').onclick = () => {
    const raw = entry.raw.trim();
    entry.raw = /^[-−]/.test(raw) ? raw.slice(1) : '-' + raw.replace(/^\+/, '');
    previous = undefined;
    sync();
  };
for (const b of root.querySelectorAll<HTMLButtonElement>('[data-preset]'))
  b.onclick = () => {
    entry.raw = b.dataset.preset!;
    previous = undefined;
    sync();
  };
for (const b of root.querySelectorAll<HTMLButtonElement>('[data-symbol]')) {
  b.onpointerdown = (e) => e.preventDefault();
  b.onclick = () => {
    amount.focus({ preventScroll: true });
    amount.setRangeText(
      b.dataset.symbol!,
      amount.selectionStart!,
      amount.selectionEnd!,
      'end',
    );
    amount.dispatchEvent(new Event('input', { bubbles: true }));
  };
}
copy.onclick = async () => {
  const current = reading;
  if (!current) return;
  clearCopy();
  try {
    await navigator.clipboard.writeText(current.main);
    if (reading !== current) return;
    copy.classList.add('copied');
    get('status').textContent = 'Copied';
    feedback = window.setTimeout(clearCopy, 2000);
  } catch {
    if (reading === current)
      get('fallback').textContent = 'Select the result to copy it manually.';
  }
};
root.disabled = false;
