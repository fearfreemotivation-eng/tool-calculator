import './tableOverflow';
import { forms } from './forms';
import { initial, type Answer, type Values } from './toolForm';
import { calendarFile } from './birthday';
import { targetDate } from './until';
import { today } from './calendar';
import { quantities, spaced } from './display';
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
function clear() {
  clearTimeout(feedback);
  copy.classList.remove('copied');
  get('status').textContent = get('fallback').textContent = '';
}
function render(tick = false) {
  const now = Date.now();
  if (!tick) clear();
  const reverse = values.direction === 'reverse';
  let message = '';
  try {
    if (id === 'until' && input('time').validity.badInput)
      throw Error('Complete the time or clear it.');
    answer = form.calculate(values, now);
  } catch (e) {
    message = (e as Error).message;
    answer = undefined;
  }
  if (id === 'birthday' || id === 'until') lastDay = today(now);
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
    if (id === 'birthday') result.textContent = answer.main;
    else
      quantities(answer.main).forEach(({ digits, unit }, i) => {
        const span = document.createElement('span'),
          small = document.createElement('small');
        small.textContent = '\u00a0' + unit;
        span.append(digits, small);
        result.append(i ? ' ' : '', span);
      });
  }
  get('detail').textContent = spaced(answer?.detail ?? '');
  clearTimeout(announce);
  announce = window.setTimeout(
    () =>
      (get('announcement').textContent = answer
        ? answer.main + ' ' + answer.detail
        : ''),
    300,
  );
  document.querySelectorAll('tbody tr').forEach((row, i) => {
    if (answer?.key === form.table.rows[i][0])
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
  values = initial(form);
  if (id === 'until') values.amount = targetDate('midnight', Date.now());
  sync();
}
root.oninput = (e) => {
  const field = e.target as HTMLInputElement;
  if (field.id === 'places' && previous) previous.places = field.value;
  else previous = undefined;
  values[field.id] = field.value;
  if (id === 'until' && field.id !== 'fold')
    values.fold = input('fold').value = 'BST';
  render();
};
get('reset').onclick = reset;
if (swap)
  swap.onclick = () => {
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
  const value = id === 'until' ? current + ' · ' + answer.detail : current;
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
if (id === 'until' || id === 'birthday')
  window.setInterval(() => {
    if (id === 'until' || lastDay !== today(Date.now())) render(true);
  }, 1000);
