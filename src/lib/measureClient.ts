import { applyAmount } from './prefill';
import './tableOverflow';
import { renderAngle } from './angleClient';
import type { MeasureId } from '../measureTools';
import type { Entry } from './measure';
import { read, fields, initialEntry, reference, rowKey } from './readings';
import { heightFields, heightPair } from './height';
import { setupHeight } from './heightClient';
import type { Exact } from './exact';
import { renderArea, resetArea, updateCost } from './areaClient';
import { quantities, spaced } from './display';
import { weightRanges, weightTable } from './weight';
import { lbPerStone } from './convert';
import { updateMassChart } from './massChart';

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
let reading: ReturnType<typeof read[MeasureId]> | undefined = read[id](entry);
let heightSource: Exact | undefined;
const heightUI = id === 'height' ? setupHeight(input => {
  heightSource = previous = undefined;
  entry = {...entry,...input};
  sync();
}) : undefined;
let announcement = 0,
  feedback = 0;

function clearCopy() {
  clearTimeout(feedback);
  get('status').textContent = '';
  get('fallback').textContent = '';
  copy.classList.remove('copied');
  if (id === 'angle') {
    get('decimal-status').textContent = '';
    get('copy-decimal').classList.remove('copied');
  }
}
const range = document.querySelector<HTMLSelectElement>('#weight-range');
function renderWeightChart(followInput: boolean) {
  if (!range) return;
  const { mode, places } = entry;
  const stone = mode === 'st';
  const ranges = weightRanges(mode);
  const key = Number(reading?.key);
  const position = stone && reading && 'mass' in reading ? Number(reading.mass.over(lbPerStone).floor()) : Math.floor(key);
  if (range.dataset.mode !== mode) {
    range.dataset.mode = mode;
    get('range-label').textContent = stone ? 'Whole stones' : mode === 'lb' ? 'Pound range' : 'Kilogram range';
    range.replaceChildren(...ranges.map(r => new Option(r.label, String(r.first))));
  }
  const active = ranges.find(r => position >= r.first && position <= r.last);
  if (followInput && active) range.value = String(active.first);
  const first = Number(range.value);
  const title = stone ? 'Stones and Pounds to KG'
    : (mode === 'kg' ? 'KG' : 'Pounds') + ' to Stones and Pounds';
  updateMassChart(title + ' conversion chart', weightTable(mode, first, places),
    reading?.key===String(key) ? key - (stone ? first * lbPerStone : first) : -1, first + ':' + places);
}
if (range) range.onchange = () => renderWeightChart(false);

function render(followInput = true) {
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
  }
  const error = get('error');
  error.hidden = true;
  error.textContent = '';
  for (const input of root.querySelectorAll('input'))
    input.removeAttribute('aria-invalid');
  try {
    reading = id === 'weight' ? read.weight(entry,previous ? read.weight(previous).mass : undefined) : id === 'angle' ? read.angle(entry, previous) : id === 'height' ? read.height(entry, heightSource) : read[id](entry);
  } catch (e) {
    reading = undefined;
    error.textContent = (e as Error).message;
    error.hidden = false;
    const target =
      document.activeElement instanceof HTMLInputElement && root.contains(document.activeElement)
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
  const detail = id === 'angle' && mode === 'deg' && reading?.key === '0' ? '' : reading?.detail ?? '';
  get('detail').textContent = spaced(detail);
  announcement = window.setTimeout(
    () =>
      (get('announcement').textContent = reading
        ? reading.main + ' ' + ((id === 'area' || id === 'height') && 'secondary' in reading && reading.secondary
            ? reading.secondary + ' ' : '') + detail
        : ''),
    300,
  );
  if (id === 'angle') renderAngle(mode === 'rad', reading && 'steps' in reading ? reading : undefined);
  if (heightUI) heightUI.render(mode, reading && 'inches' in reading ? reading : undefined);
  else if (id === 'area') renderArea(mode, reading && 'piece' in reading ? reading : undefined);
  else if (id === 'weight') renderWeightChart(followInput);
  else document.querySelectorAll('tbody tr').forEach((row, i) => {
    if (reading?.key === rowKey(id, reference[id].rows[i]))
      row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  });
  for (const button of root.querySelectorAll<HTMLElement>('[data-preset]'))
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.preset === reading?.key && (id !== 'angle' || !button.closest('[hidden]'))),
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
  if ((id === 'angle'||id==='weight') && event.target === field('places')) {
    entry.places = Number(field('places').value);
    if (previous) previous.places = entry.places;
    if(id==='weight'&&previous){
      Object.assign(entry,read.weight(previous).swap);
      amount.value=entry.raw;extra.value=entry.extra;
    }
    render(id!=='weight');
    return;
  }
  if (id === 'area' && (event.target === field('price') || event.target === field('basis'))) {
    updateCost(reading && 'piece' in reading ? reading : undefined, event.target === field('basis'));
    return;
  }
  previous = undefined;
  if (id === 'height') {
    heightSource = undefined;
    if (event.target === field('mode') && reading && 'inches' in reading) {
      heightSource = reading.inches;
      entry = {...entry, ...heightFields(heightSource,field('mode').value)};
      sync();
      return;
    }
  }
  if (id === 'height' && event.target === amount) {
    const pair = heightPair(amount.value);
    if (pair && (event as InputEvent).inputType === 'insertFromPaste') {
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
  render(event.target !== field('places'));
};
get('reset').onclick = () => {
  if (heightUI) {
    heightSource = undefined;
    heightUI.reset();
  }
  if (id === 'area') resetArea();
  if (id === 'angle') get('angle-details').querySelectorAll('details').forEach(d => d.open = false);
  previous = undefined;
  entry = initialEntry(id);
  sync();
};
if (get('swap'))
  get('swap').onclick = () => {
    if (heightUI) heightSource = reading && 'inches' in reading ? reading.inches : undefined;
    if (previous) {
      entry = previous;
      previous = undefined;
    } else if (reading && 'swap' in reading && reading.swap) {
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
    const toggleSign = (value:string) => {
      const raw = value.trim();
      return /^[-−]/.test(raw) ? raw.slice(1) : '-' + raw.replace(/^\+/, '');
    };
    entry.raw = toggleSign(entry.raw);
    if (id === 'angle' && previous) previous.raw = toggleSign(previous.raw);
    else previous = undefined;
    sync();
  };
for (const b of root.querySelectorAll<HTMLButtonElement>('[data-preset]'))
  b.onclick = () => {
    entry.raw = b.dataset.radians ?? b.dataset.preset!;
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
async function copyResult(button:HTMLElement, decimal = false) {
  const current = reading;
  if (!current) return;
  clearCopy();
  try {
    await navigator.clipboard.writeText(decimal ? current.detail.replace('Decimal: ', '') : current.main);
    if (reading !== current) return;
    button.classList.add('copied');
    get(decimal ? 'decimal-status' : 'status').textContent = 'Copied';
    feedback = window.setTimeout(clearCopy, 2000);
  } catch {
    if (reading === current)
      get('fallback').textContent = 'Select the result to copy it manually.';
  }
}
copy.onclick = () => copyResult(copy);
if (id === 'angle') {
  const button = get('copy-decimal');
  button.onclick = () => copyResult(button,true);
  render();
}
if (heightUI) {
  function carry() {
    if (!reading || !('inches' in reading)) return;
    if (heightPair(entry.raw)) {
      entry = {...entry,...heightFields(reading.inches,'pair',true)};
      sync();
      return;
    }
    if (entry.mode !== 'pair' || Number(entry.extra.replaceAll(',','')) < 12) return;
    entry = {...entry,...heightFields(reading.inches,'pair',true)};
    amount.value = entry.raw;
    extra.value = entry.extra;
  }
  for (const input of [amount,extra]) {
    input.onkeydown = e => { if (e.key === 'Enter') carry(); };
    input.onblur = carry;
  }
  if (reading && 'inches' in reading) heightUI.render(entry.mode,reading);
}
if (id === 'area' && reading && 'piece' in reading) renderArea(entry.mode, reading);
if (range) {
  renderWeightChart(true);
  range.disabled = false;
}
root.disabled = false;

applyAmount();
