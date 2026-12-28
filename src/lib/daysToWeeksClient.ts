import {
  daysMoreUnits,
  daysToWeeksChart,
  daysToWeeksPresets,
  daysToWeeksSteps,
  readDaysToWeeks,
  weeksToDaysPresets,
} from './daysToWeeks';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;

let currentBand: 'all' | 'short' | 'year' = 'all';

function setDisclosure(btnId: string, panelId: string, open: boolean, closed: string, openLabel: string) {
  get(btnId).setAttribute('aria-expanded', String(open));
  get(btnId).textContent = open ? openLabel : closed;
  get(panelId).hidden = !open;
}

export function bindDaysToWeeksUI(rerender: () => void) {
  get('d2w-more-toggle').onclick = () => {
    const next = get('d2w-more-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('d2w-more-toggle', 'd2w-more-body', next, 'More units ↓', 'Hide units ↑');
  };
  get('d2w-calc-toggle').onclick = () => {
    const next = get('d2w-calc-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('d2w-calc-toggle', 'd2w-calc-body', next, 'Show calculation ↓', 'Hide calculation ↑');
  };
  const bandSel = document.getElementById('d2w-band') as HTMLSelectElement | null;
  if (bandSel) {
    bandSel.addEventListener('change', () => {
      currentBand = bandSel.value as 'all' | 'short' | 'year';
      rerender();
    });
  }
}

export function resetDaysToWeeksUI() {
  currentBand = 'all';
  const bandSel = document.getElementById('d2w-band') as HTMLSelectElement | null;
  if (bandSel) bandSel.value = 'all';
  setDisclosure('d2w-more-toggle', 'd2w-more-body', false, 'More units ↓', 'Hide units ↑');
  setDisclosure('d2w-calc-toggle', 'd2w-calc-body', false, 'Show calculation ↓', 'Hide calculation ↑');
}

export function renderDaysToWeeks(v: Values, answer?: Answer) {
  const reverse = v.direction === 'reverse';
  get('amount-label').textContent = reverse ? 'Weeks' : 'Days';
  get('amount-help').textContent = reverse
    ? 'Enter whole or decimal weeks. Additional days above 6 are carried into complete weeks in the summary.'
    : 'Enter whole days, decimals (e.g. 10.5) or fractions (e.g. 1/2).';
  get('d2w-ans-label').textContent = reverse ? 'Total days' : 'Result';

  const bandWrap = document.getElementById('d2w-band-wrap');
  if (bandWrap) bandWrap.hidden = reverse;

  // Dynamic presets
  const presetBox = get('presets');
  const targetList = reverse ? weeksToDaysPresets : daysToWeeksPresets;
  const buttons = presetBox.querySelectorAll<HTMLButtonElement>('button');
  buttons.forEach((btn, i) => {
    const val = String(targetList[i]);
    btn.dataset.preset = val;
    btn.textContent = reverse ? `${val} ${val === '1' ? 'wk' : 'wks'}` : `${val} d`;
    btn.setAttribute('aria-label', reverse ? `${val} ${val === '1' ? 'week' : 'weeks'}` : `${val} days`);
  });

  // Dynamic chart
  const chart = daysToWeeksChart(reverse, currentBand);
  get('caption-0').textContent = chart.title;
  get('chart-link').textContent = chart.linkLabel;
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
  chart.headers.forEach((h, i) => {
    table.tHead!.rows[0].cells[i].textContent = h;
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

  const calcBody = get('d2w-calc-body');
  if (!answer) {
    buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    calcBody.replaceChildren();
    get('d2w-u-hours').textContent = '';
    get('d2w-u-mins').textContent = '';
    get('d2w-u-secs').textContent = '';
    return;
  }

  const r = readDaysToWeeks(v);
  const activeKey = reverse ? r.inputWeeks.full(false) : r.totalDays.full(false);
  buttons.forEach((btn) => {
    const pressed = activeKey === btn.dataset.preset && (!reverse || r.extraDays.n === 0n);
    btn.setAttribute('aria-pressed', String(pressed));
  });

  const more = daysMoreUnits(r.totalDays);
  get('d2w-u-hours').textContent = more.hours;
  get('d2w-u-mins').textContent = more.minutes;
  get('d2w-u-secs').textContent = more.seconds;

  const s = daysToWeeksSteps(v);
  calcBody.replaceChildren();
  const h = document.createElement('p');
  h.className = 'font-semibold';
  h.textContent = s.heading;
  calcBody.append(h);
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

  for (const tr of Array.from(body.rows)) {
    if (answer.key && tr.cells[0].textContent === answer.key) {
      tr.setAttribute('aria-current', 'true');
    }
  }
}
