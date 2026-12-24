import { today, ukDate } from './calendar';
import { yearTable } from './birthYear';
import { slope } from './patio';
import { fmt } from './convert';
import type { ToolForm, Values } from './toolForm';
const get = (key: string) => document.getElementById(key)!;
let asOf = '';
function refreshYears(now: number) {
  const ref = today(now);
  if (ref === asOf) return;
  asOf = ref;
  const table = yearTable(ref);
  get('caption-0').nextElementSibling!.textContent =
    'As of ' + ukDate(ref) + ' in London. A birthday today counts as passed.';
  document.querySelectorAll('tbody tr').forEach((row, i) => {
    Array.from(row.children).forEach(
      (cell, j) => (cell.textContent = table.rows[i][j]),
    );
  });
}
function draw(v: Values) {
  const { drop, run, scale, high, low } = slope(v);
  const unit = scale === 1 ? ' mm' : ' in';
  const down = drop >= 0;
  const a = drop === 0 ? 34 : 10,
    b = drop === 0 ? 34 : 58;
  const upper = (drop ? 'High ' : 'Level ') + fmt(high ?? 0, 4) + unit;
  const lower =
    (drop ? 'Low ' : 'Level ') +
    fmt(low ?? -Math.abs(drop) / scale, 4).replace('-', '−') +
    unit;
  get('left-edge').textContent = down ? upper : lower;
  get('right-edge').textContent = down ? lower : upper;
  get('fall-line').setAttribute(
    'd',
    down ? 'M10 ' + a + 'L290 ' + b : 'M10 ' + b + 'L290 ' + a,
  );
  get('fall-arrow').setAttribute(
    'd',
    !drop ? '' : down ? 'M86 10L214 32' : 'M214 10L86 32',
  );
  get('horizontal').textContent =
    'Horizontal run ' +
    fmt(run / (scale === 1 ? 1000 : 304.8), 5) +
    (scale === 1 ? ' m' : ' ft') +
    (high === null ? ' · Relative levels' : '');
}
export function updateFields(
  id: string,
  v: Values,
  form: ToolForm,
  valid: boolean,
  now: number,
) {
  const reverse = v.direction === 'reverse';
  let label = form.rows.flat().find((f) => f.id === 'amount')!.label;
  let help = form.helper;
  if (id === 'birthYear') {
    refreshYears(now);
    label = reverse
      ? 'Birth date (DD/MM/YYYY)'
      : v.mode === 'turn'
        ? 'Age you turn this year'
        : 'Age in years';
    if (reverse) help = 'Enter eight digits for day, month and year.';
    else if (v.mode === 'turn') help = 'Use the age you reach by 31 December.';
  } else if (id === 'gramCups' || id === 'mlCups') {
    if (reverse) {
      label = 'Cups';
      help = 'Enter a decimal or a fraction such as 1/3.';
    }
    if (id === 'mlCups') {
      get('presets').hidden = reverse;
      for (const b of document.querySelectorAll<HTMLElement>('[data-preset]')) {
        b.setAttribute(
          'aria-pressed',
          String(
            valid && !reverse && Number(v.amount) === Number(b.dataset.preset),
          ),
        );
        b.setAttribute('aria-label', b.dataset.preset + ' ml');
      }
    } else if (!reverse && v.basis === 'custom')
      help = 'Use the grams per cup given in your recipe.';
  } else if (id === 'patio') {
    const imperial = v.units === 'imperial';
    get('run-label').textContent = imperial ? 'Run (ft)' : 'Run (m)';
    get('high-label').textContent = imperial
      ? 'High (in, optional)'
      : 'High (mm, optional)';
    label = reverse
      ? imperial
        ? 'Drop (in)'
        : 'Drop (mm)'
      : v.mode === 'percent'
        ? 'Grade (%)'
        : v.mode === 'rate'
          ? 'Fall (mm/m)'
          : 'Slope (1 in N)';
    get('negative').hidden = !reverse && v.mode === 'ratio';
    get('fall-figure').hidden = !valid;
    if (valid) draw(v);
  } else if (id === 'freezing') {
    if (v.mode === 'timing')
      help = 'Use the measured time to freeze solid at these settings.';
  } else return;
  get('amount-label').textContent = label;
  get('amount-help').textContent = help;
}
