import {
  computeWorkingDays,
  daysToHoursPresets,
  futureLocalTime,
  hoursCalculationSteps,
  hoursMoreUnits,
  hoursToDaysChart,
  hoursToDaysPresets,
  readHoursToDays,
  showSmart,
} from './hoursToDays';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;
const select = (id: string) => get(id) as HTMLSelectElement;

let lastTotalHours: ReturnType<typeof readHoursToDays>['totalHours'] | undefined;
let manualFuture = false;

function currentLocalDateISO() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function currentLocalTimeHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function setDisclosure(btnId: string, panelId: string, open: boolean, closed: string, openLabel: string) {
  get(btnId).setAttribute('aria-expanded', String(open));
  get(btnId).textContent = open ? openLabel : closed;
  get(panelId).hidden = !open;
}

function updateWorkingPanel() {
  const sel = select('h2d-work-sel');
  const wrap = get('h2d-work-custom-wrap');
  const err = get('h2d-work-error');
  const out = get('h2d-work-out');
  const customInput = input('h2d-work-custom');
  wrap.hidden = sel.value !== 'custom';
  err.hidden = true;
  err.textContent = '';
  customInput.removeAttribute('aria-invalid');
  if (!lastTotalHours) {
    out.hidden = true;
    return;
  }
  const perDayRaw = sel.value === 'custom' ? customInput.value : sel.value;
  try {
    const w = computeWorkingDays(lastTotalHours, perDayRaw);
    out.hidden = false;
    get('h2d-work-text').textContent = w.text;
    get('h2d-work-dec').textContent = w.decimalText;
  } catch (e) {
    out.hidden = true;
    if (sel.value === 'custom') customInput.setAttribute('aria-invalid', 'true');
    err.textContent = (e as Error).message;
    err.hidden = false;
  }
}

function updateFuturePanel() {
  const err = get('h2d-f-error');
  const out = get('h2d-f-out');
  const dst = get('h2d-f-dst');
  const dateEl = input('h2d-f-date');
  const timeEl = input('h2d-f-time');
  dateEl.removeAttribute('aria-invalid');
  timeEl.removeAttribute('aria-invalid');
  err.hidden = true;
  err.textContent = '';
  if (!lastTotalHours) {
    out.hidden = true;
    dst.hidden = true;
    return;
  }
  if (!dateEl.value) dateEl.value = currentLocalDateISO();
  if (!timeEl.value) timeEl.value = currentLocalTimeHHMM();
  try {
    const f = futureLocalTime(dateEl.value, timeEl.value, lastTotalHours);
    out.hidden = false;
    get('h2d-f-res-date').textContent = f.dateLabel;
    get('h2d-f-res-time').textContent = f.timeLabel;
    get('h2d-f-res-tz').textContent = f.tzName || 'Local device time';
    dst.hidden = !f.dstCrossed;
  } catch (e) {
    out.hidden = true;
    dst.hidden = true;
    err.textContent = (e as Error).message;
    err.hidden = false;
  }
}

function futureHeadingText() {
  if (!lastTotalHours) return 'What time will it be later?';
  const h = showSmart(lastTotalHours, 2);
  const unit = lastTotalHours.n === lastTotalHours.d ? 'hour' : 'hours';
  return `What time will it be in ${h} ${unit}?`;
}

export function bindHoursToDaysUI() {
  get('h2d-more-toggle').onclick = () => {
    const next = get('h2d-more-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('h2d-more-toggle', 'h2d-more-body', next, 'More units ↓', 'Hide units ↑');
  };
  get('h2d-calc-toggle').onclick = () => {
    const next = get('h2d-calc-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('h2d-calc-toggle', 'h2d-calc-body', next, 'Show calculation ↓', 'Hide calculation ↑');
  };
  get('h2d-work-toggle').onclick = () => {
    const next = get('h2d-work-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('h2d-work-toggle', 'h2d-work-body', next, 'Convert working hours to days', 'Hide working hours');
    updateWorkingPanel();
  };
  get('h2d-future-toggle').onclick = () => {
    const next = get('h2d-future-toggle').getAttribute('aria-expanded') !== 'true';
    if (next && !manualFuture) {
      input('h2d-f-date').value = currentLocalDateISO();
      input('h2d-f-time').value = currentLocalTimeHHMM();
    }
    setDisclosure('h2d-future-toggle', 'h2d-future-body', next, futureHeadingText(), 'Hide future date and time');
    updateFuturePanel();
  };
  select('h2d-work-sel').addEventListener('change', updateWorkingPanel);
  input('h2d-work-custom').addEventListener('input', updateWorkingPanel);
  input('h2d-f-date').addEventListener('input', () => {
    manualFuture = true;
    updateFuturePanel();
  });
  input('h2d-f-time').addEventListener('input', () => {
    manualFuture = true;
    updateFuturePanel();
  });
  get('h2d-f-now').onclick = () => {
    manualFuture = false;
    input('h2d-f-date').value = currentLocalDateISO();
    input('h2d-f-time').value = currentLocalTimeHHMM();
    updateFuturePanel();
  };
}

export function resetHoursToDaysUI() {
  manualFuture = false;
  setDisclosure('h2d-more-toggle', 'h2d-more-body', false, 'More units ↓', 'Hide units ↑');
  setDisclosure('h2d-calc-toggle', 'h2d-calc-body', false, 'Show calculation ↓', 'Hide calculation ↑');
  setDisclosure('h2d-work-toggle', 'h2d-work-body', false, 'Convert working hours to days', 'Hide working hours');
  setDisclosure('h2d-future-toggle', 'h2d-future-body', false, 'What time will it be in 150 hours?', 'Hide future date and time');
  select('h2d-work-sel').value = '8';
  input('h2d-work-custom').value = '8';
  input('h2d-f-date').value = currentLocalDateISO();
  input('h2d-f-time').value = currentLocalTimeHHMM();
}

export function renderHoursToDays(v: Values, answer?: Answer) {
  const reverse = v.direction === 'reverse';
  get('amount-label').textContent = reverse ? 'Days' : 'Hours';
  get('amount-help').textContent = reverse
    ? 'Enter whole or decimal days. Blank additional hours means zero.'
    : 'Enter whole hours, decimals (e.g. 12.5) or fractions (e.g. 1/2).';
  get('h2d-ans-label').textContent = reverse ? 'Total hours' : 'Result';

  // Update presets dynamically for direction
  const presetBox = get('presets');
  const targetList = reverse ? daysToHoursPresets : hoursToDaysPresets;
  const buttons = presetBox.querySelectorAll<HTMLButtonElement>('button');
  buttons.forEach((btn, i) => {
    const val = String(targetList[i]);
    btn.dataset.preset = val;
    btn.textContent = reverse ? `${val} ${val === '1' ? 'day' : 'days'}` : `${val} h`;
    btn.setAttribute('aria-label', reverse ? `${val} ${val === '1' ? 'day' : 'days'}` : `${val} hours`);
  });

  // Update chart direction & headers
  const chart = hoursToDaysChart(reverse);
  get('caption-0').textContent = chart.title;
  get('chart-link').textContent = chart.linkLabel;
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
  const headRow = table.tHead!.rows[0];
  chart.headers.forEach((h, i) => {
    headRow.cells[i].textContent = h;
  });
  const body = table.tBodies[0];
  body.replaceChildren();
  for (const row of chart.rows) {
    const tr = body.insertRow();
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = row[0];
    const td1 = document.createElement('td');
    td1.textContent = row[1];
    const td2 = document.createElement('td');
    td2.textContent = row[2];
    tr.append(th, td1, td2);
  }

  const calcBody = get('h2d-calc-body');
  if (!answer) {
    lastTotalHours = undefined;
    buttons.forEach((btn) => btn.setAttribute('aria-pressed', 'false'));
    calcBody.replaceChildren();
    get('h2d-u-weeks').textContent = '';
    get('h2d-u-mins').textContent = '';
    get('h2d-u-secs').textContent = '';
    updateWorkingPanel();
    updateFuturePanel();
    return;
  }

  const r = readHoursToDays(v);
  lastTotalHours = r.totalHours;

  // Highlight active preset cleanly using exact comparison
  const activeAmt = reverse ? r.inputDays.full(false) : r.totalHours.full(false);
  buttons.forEach((btn) => {
    const pressed = activeAmt === btn.dataset.preset && (!reverse || r.extraHours.n === 0n);
    btn.setAttribute('aria-pressed', String(pressed));
  });

  // More units
  const more = hoursMoreUnits(r.totalHours);
  get('h2d-u-weeks').textContent = more.weeks;
  get('h2d-u-mins').textContent = more.minutes;
  get('h2d-u-secs').textContent = more.seconds;

  // Dynamic future heading (only when collapsed so toggle label reads clearly)
  if (get('h2d-future-toggle').getAttribute('aria-expanded') !== 'true') {
    get('h2d-future-toggle').textContent = futureHeadingText();
  }

  // Calculation disclosure
  const s = hoursCalculationSteps(v);
  calcBody.replaceChildren();
  const hEl = document.createElement('p');
  hEl.className = 'font-semibold';
  hEl.textContent = s.heading;
  calcBody.append(hEl);
  for (const step of s.steps) {
    const t = document.createElement('p');
    t.className = 'font-semibold mt-2';
    t.textContent = step.title;
    const n = document.createElement('p');
    n.textContent = step.note;
    const eq = document.createElement('p');
    eq.className = 'font-semibold';
    eq.textContent = step.eq;
    calcBody.append(t, n, eq);
  }
  const c = document.createElement('p');
  c.className = 'font-bold mt-2';
  c.textContent = s.conclusion;
  calcBody.append(c);

  updateWorkingPanel();
  updateFuturePanel();

  // Exact matching-row highlight on dynamic chart
  for (const tr of Array.from(body.rows)) {
    if (answer.key && tr.cells[0].textContent === answer.key) {
      tr.setAttribute('aria-current', 'true');
    }
  }
}
