import { batch6Fields, bindTabs, calendarMonths } from './batch6Client';
import { ukDate } from './calendar';
import { updateFields } from './batch5Client';
import { setupRows } from './runRows';
import './tableOverflow';
import { forms } from './forms';
import { initial, type Answer, type Values } from './toolForm';
import { calendarFile } from './birthday';
import { targetDate } from './until';
import { today } from './calendar';
import { quantities, spaced } from './display';
import { poundsReading, poundsTable } from './pounds';
import { updateMassChart } from './massChart';
const get = (id: string) => document.getElementById(id)!;
const input = (name: string) => get(name) as HTMLInputElement;
const root = get('calculator') as HTMLFieldSetElement;
const id = root.dataset.id as keyof typeof forms;
const form = forms[id],
  fields = form.rows.flat();
const swap = input('swap'),
  copy = input('copy'),
  error = get('error');
let values: Values, previous: Values | undefined, answer: Answer | undefined;
let feedback = 0,
  announce = 0,
  lastDay = '';
const buttons = root.querySelectorAll<HTMLButtonElement>('[data-preset]');
const more = get('more-units');
function showUnits(open: boolean) {
  more.setAttribute('aria-expanded', String(open));
  more.textContent = open ? 'Hide units' : 'More units';
  get('breakdown').hidden = !open;
}
if (more) more.onclick = () => showUnits(more.getAttribute('aria-expanded') !== 'true');
function clear() {
  clearTimeout(feedback);
  copy.classList.remove('copied');
  get('status').textContent = get('fallback').textContent = '';
}
function render(tick = false) {
  const now = Date.now();
  if (id === 'linear') {
    for (const key of Object.keys(values))
      if (/^(run|opening)\d/.test(key)) delete values[key];
    for (const f of root.querySelectorAll<HTMLInputElement>(
      '.runs input,.runs select',
    ))
      values[f.id] = f.value;
    input('extraWaste').closest('label')!.hidden = values.waste !== 'custom';
    get('stock-row').hidden = values.stock !== 'custom';
  }
  if (id === 'bytes') values.limit = input('limit').value;
  if (id === 'hebrew') calendarMonths(values);
  if (!tick) clear();
  const reverse = values.direction === 'reverse';
  let message = '';
  try {
    if (id === 'exam' && input('start').validity.badInput)
      throw Error('Complete the start time or clear it.');
    if (id === 'until' && input('time').validity.badInput)
      throw Error('Complete the time or clear it.');
    if (id === 'pounds' && previous) {
      const reading = poundsReading(values, previous.amount);
      values.amount = input('amount').value = reading.generated;
      answer = reading;
    } else answer = form.calculate(values, now);
  } catch (e) {
    message = (e as Error).message;
    answer = undefined;
  }
  if (id === 'birthYear' || id === 'patio') values.direction ??= 'forward';
  batch6Fields(id, values, answer);
  updateFields(id, values, form, !!answer, now);
  if (id === 'birthday' || id === 'until' || id === 'birthYear')
    lastDay = today(now);
  if (
    tick &&
    message === error.textContent &&
    get('result').dataset.value === (answer?.main ?? '')
  ) {
    get('detail').textContent = spaced(answer?.detail ?? '');
    return;
  }
  values.repeated = answer?.repeated ? 'yes' : 'no';
  for (const f of fields) {
    input(f.id).removeAttribute('aria-invalid');
    if (f.when)
      input(f.id).closest('label')!.hidden = !Object.entries(f.when).every(
        ([key, v]) => v.split(' ').includes(values[key]),
      );
  }
  if (id === 'kilos')
    get('amount-label').textContent =
      values.mode === 'kg'
        ? 'Kilograms (kg)'
        : values.mode === 'mixed'
          ? 'Stone (st)'
          : 'Decimal stone';
  if (id === 'power') {
    get('volts-label').textContent =
      values.mode === 'three' ? 'Line volts (V)' : 'Volts (V)';
    get('amount-label').textContent = reverse
      ? 'Watts (W)'
      : values.mode === 'three'
        ? 'Line amps (A)'
        : 'Amps (A)';
    get('amount-help').textContent =
      values.mode === 'dc'
        ? 'Enter the DC voltage and ' + (reverse ? 'power.' : 'current.')
        : reverse
          ? 'Use RMS voltage and a positive power factor.'
          : 'Example settings. Use RMS values and leave unknown power factor blank.';
  }
  if (id === 'pints') {
    get('amount-label').textContent = reverse
      ? 'Litres'
      : values.standard + ' pints';
    get('presets').hidden = reverse;
  }
  if (['bytes', 'megabytes', 'fluidOz', 'pounds'].includes(id)) {
    const binary = values.unit === 'MiB';
    const weight = values.mode === 'weight';
    const labels: Record<string, string> = {
      bytes: reverse ? 'Megabytes (MB)' : 'Bytes (B)',
      megabytes: reverse
        ? 'Bytes (B)'
        : binary
          ? 'Mebibytes (MiB)'
          : 'Megabytes (MB)',
      fluidOz: reverse
        ? 'Millilitres (ml)'
        : weight
          ? 'Weight ounces (oz)'
          : 'Fluid ounces (fl oz)',
      pounds: reverse ? 'Pounds (lb)' : 'Kilograms (kg)',
    };
    get('amount-label').textContent = labels[id];
    input('amount').inputMode =
      labels[id] === 'Bytes (B)' ? 'numeric' : 'decimal';
    if (id === 'bytes') {
      input('places').closest('label')!.hidden = reverse;
      root.querySelector<HTMLElement>('.file-options')!.hidden = reverse;
      get('amount-help').textContent = reverse
        ? 'Copy takes the largest whole byte count that fits.'
        : form.helper;
    }
    if (id === 'megabytes')
      get('amount-help').textContent = reverse
        ? 'Enter a whole number of bytes.'
        : form.helper;
    if (id === 'fluidOz')
      get('amount-help').textContent = weight
        ? 'Use the density of your ingredient in g/ml.'
        : reverse
          ? 'Enter millilitres to compare UK and US fluid ounces.'
          : form.helper;
    if (buttons.length) {
      get('presets').hidden = reverse;
      for (const button of buttons) {
        const key = button.dataset.preset!;
        button.setAttribute(
          'aria-pressed',
          String(!!answer && !reverse && (id === 'pounds' ? answer.key === key : Number(values.amount) === Number(key))),
        );
        button.setAttribute(
          'aria-label',
          key +
            ' ' +
            (id === 'megabytes'
              ? values.unit
              : id === 'pounds'
                ? 'kg'
                : weight
                  ? 'oz'
                  : 'fl oz'),
        );
      }
    }
  }
  error.hidden = !message;
  if (error.textContent !== message) error.textContent = message;
  if (message) {
    const field = message.startsWith('Voltage')
      ? 'volts'
      : message.startsWith('Power factor') ||
          message.startsWith('Enter a power factor')
        ? 'factor'
        : id === 'until' && values.amount
          ? 'time'
          : document.activeElement instanceof HTMLInputElement
            ? document.activeElement.id
            : 'amount';
    input(field).setAttribute('aria-invalid', 'true');
  }
  copy.disabled = !answer;
  if (swap) swap.disabled = !answer?.swap && !reverse;

  if (id === 'birthday') input('calendar').disabled = !answer;
  const result = get('result');
  result.dataset.value = answer?.main ?? '';
  result.setAttribute('for', fields.map((f) => f.id).join(' '));
  result.replaceChildren();
  if (answer) {
    if (
      id === 'exam' ||
      id === 'hebrew' ||
      id === 'birthday' ||
      id === 'birthYear' ||
      (id === 'patio' && reverse)
    )
      result.textContent = answer.main;
    else
      quantities(answer.main).forEach(({ digits, unit }, i) => {
        const span = document.createElement('span'),
          small = document.createElement('small');
        small.textContent = '\u00a0' + unit;
        span.append(digits, small);
        result.append(i ? ' ' : '', span);
      });
  }
  if (id === 'pounds') {
    const [support, ...extra] = (answer?.detail ?? '').split('\n');
    get('detail').textContent = spaced(support);
    get('breakdown').textContent = spaced(extra.join('\n'));
    get('units').hidden = !extra.length;
    const grid = reverse ? poundsTable(true) : form.table;
    updateMassChart(reverse ? 'Pounds to KG Conversion Chart' : 'KG to Pounds Conversion Chart',
      grid, grid.rows.findIndex(([key]) => key === answer?.key));
  } else get('detail').textContent = spaced(answer?.detail ?? '');
  clearTimeout(announce);
  announce = window.setTimeout(
    () =>
      (get('announcement').textContent = answer
        ? answer.main + ' ' + (more && get('breakdown').hidden ? answer.detail.split('\n')[0] : answer.detail)
        : ''),
    300,
  );
  if (id !== 'pounds') document.querySelectorAll('tbody tr').forEach((row, i) => {
    if (
      !(reverse && (id === 'bytes' || id === 'megabytes')) &&
      answer?.key ===
        (id === 'gramCups'
          ? form.table.rows[i].slice(0, 2).join('|')
          : form.table.rows[i][0])
    )
      row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  });
  if (id === 'pints')
    for (const b of buttons) {
      b.setAttribute(
        'aria-pressed',
        String(!!answer && !reverse && answer.key === b.textContent),
      );
      b.setAttribute(
        'aria-label',
        b.textContent + ' ' + values.standard + ' pints',
      );
    }
}
function sync() {
  for (const f of fields) input(f.id).value = values[f.id];
  render();
}
function reset() {
  previous = undefined;
  if (more) showUnits(false);
  values = initial(form);
  if (id === 'bytes') input('limit').value = input('file').value = '';
  if (id === 'linear') {
    get('pieces').replaceChildren();
    for (const field of root.querySelectorAll<
      HTMLInputElement | HTMLSelectElement
    >('.runs input,.runs select')) {
      if (field instanceof HTMLSelectElement)
        field.selectedIndex = field.id === 'stockUnit' ? 1 : 0;
      else field.value = '';
    }
  }
  if (id === 'hebrew') {
    lastDay = today(Date.now());
    values.amount = ukDate(lastDay);
  }
  if (id === 'until') values.amount = targetDate('midnight', Date.now());
  sync();
}
bindTabs((mode) => {
  if (mode === values.mode) return;
  previous = undefined;
  if (id === 'hebrew' && answer?.swap) {
    if (mode === 'range' && answer.swap.year) values.year = answer.swap.year;
    if (mode === answer.swap.mode) Object.assign(values, answer.swap);
  }
  values.mode = mode;
  sync();
});
if (id === 'linear') setupRows(root);
if (get('negative'))
  get('negative').onclick = () => {
    const field = input(id === 'patio' ? 'amount' : 'freezer');
    field.value = /^[-−]/.test(field.value)
      ? field.value.slice(1)
      : '-' + field.value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };
if (id === 'gramCups')
  input('ingredient').onfocus = () => input('ingredient').select();

root.oninput = (e) => {
  const field = e.target as HTMLInputElement;
  if (id === 'bytes' && field.id === 'file') {
    const file = field.files?.[0];
    if (file)
      values.amount = input('amount').value = file.size.toLocaleString('en-GB');
    previous = undefined;
    render();
    return;
  }
  if (id === 'bytes' && field.id === 'amount') input('file').value = '';
  if (id === 'bytes' && field.id === 'limit' && previous)
    previous.limit = field.value;
  else if (field.id === 'places' && previous) previous.places = field.value;
  else previous = undefined;
  values[field.id] = field.value;
  if (id === 'until' && field.id !== 'fold')
    values.fold = input('fold').value = 'BST';
  render();
};
get('reset').onclick = reset;
if (swap)
  swap.onclick = () => {
    if (id === 'bytes') input('file').value = '';
    const old = values;
    values = previous ?? {
      ...values,
      ...(answer?.swap ?? { direction: 'forward', amount: '' }),
    };
    previous = previous ? undefined : old;
    sync();
  };
for (const b of buttons)
  b.onclick = () => {
    previous = undefined;
    const key = b.dataset.preset!;
    if (id === 'until')
      Object.assign(values, {
        amount: targetDate(key, Date.now()),
        time: '00:00',
        fold: 'BST',
      });
    else if (id === 'exam') values.rate = key;
    else values.amount = key;
    sync();
  };
if (id === 'birthday')
  get('calendar').onclick = () => {
    if (!answer?.event) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([calendarFile(answer.event, Date.now())], {
        type: 'text/calendar',
      }),
    );
    link.download = 'half-birthday.ics';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
copy.onclick = async () => {
  if (!answer) return;
  clear();
  const current = answer.main;
  const value =
    answer.copy ?? (id === 'until' ? current + ' · ' + answer.detail : current);
  try {
    await navigator.clipboard.writeText(value);
    if (answer?.main !== current) return;
    copy.classList.add('copied');
    get('status').textContent = 'Copied';
    feedback = window.setTimeout(clear, 2000);
  } catch {
    get('fallback').textContent = 'Select the result to copy it manually.';
  }
};
reset();
root.disabled = false;
if (id === 'until' || id === 'birthday' || id === 'birthYear')
  window.setInterval(() => {
    if (id === 'until' || lastDay !== today(Date.now())) render(true);
  }, 1000);
if (id === 'hebrew')
  window.setInterval(() => {
    const current = today(Date.now());
    if (current === lastDay) return;
    if (values.mode === 'civil' && values.amount === ukDate(lastDay)) {
      values.amount = ukDate(current);
      previous = undefined;
      sync();
    }
    lastDay = current;
  }, 1000);
