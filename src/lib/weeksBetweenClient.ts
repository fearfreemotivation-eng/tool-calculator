import { today, ukDate } from './calendar';
import { shift } from './civil';
import {
  computeWeeksBetween,
  parseUkDate,
  weeksBreakdown,
  weeksCalculationSteps,
} from './weeksBetween';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;

let breakdownPage = 0;
let lastRange: { earlierIso: string; totalDays: number } | undefined;

function setDisclosure(btnId: string, panelId: string, open: boolean, closed: string, openLabel: string) {
  get(btnId).setAttribute('aria-expanded', String(open));
  get(btnId).textContent = open ? openLabel : closed;
  get(panelId).hidden = !open;
}

function renderBreakdown() {
  const table = get('wb-break-table') as HTMLTableElement;
  const body = table.tBodies[0];
  const pager = get('wb-break-pager');
  body.replaceChildren();
  if (!lastRange || lastRange.totalDays === 0) {
    pager.hidden = true;
    return;
  }
  const data = weeksBreakdown(lastRange.earlierIso, lastRange.totalDays, breakdownPage);
  breakdownPage = data.page;
  for (const row of data.rows) {
    const tr = body.insertRow();
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = `Week ${row.num}`;
    const td1 = document.createElement('td');
    td1.textContent = row.start;
    const td2 = document.createElement('td');
    td2.textContent = row.end;
    const td3 = document.createElement('td');
    td3.textContent = String(row.days);
    tr.append(th, td1, td2, td3);
  }
  if (data.pageCount > 1) {
    pager.hidden = false;
    (get('wb-prev-page') as HTMLButtonElement).disabled = data.page <= 0;
    (get('wb-next-page') as HTMLButtonElement).disabled = data.page >= data.pageCount - 1;
    get('wb-page-info').textContent = `Page ${data.page + 1} of ${data.pageCount} (${data.totalWeeks} weeks)`;
  } else {
    pager.hidden = true;
  }
}

export function bindWeeksBetweenUI(
  setDates: (startUk?: string, endUk?: string, inclusive?: string) => void,
  triggerSwap: () => void,
) {
  get('wb-calc-toggle').onclick = () => {
    const next = get('wb-calc-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('wb-calc-toggle', 'wb-calc-body', next, 'Show calculation ↓', 'Hide calculation ↑');
  };
  get('wb-break-toggle').onclick = () => {
    const next = get('wb-break-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('wb-break-toggle', 'wb-break-body', next, 'View weekly breakdown', 'Hide weekly breakdown');
    if (next) renderBreakdown();
  };
  get('wb-prev-page').onclick = () => {
    breakdownPage = Math.max(0, breakdownPage - 1);
    renderBreakdown();
  };
  get('wb-next-page').onclick = () => {
    breakdownPage += 1;
    renderBreakdown();
  };
  get('wb-start-today').onclick = () => {
    setDates(ukDate(today(Date.now())), undefined, undefined);
  };
  get('wb-end-today').onclick = () => {
    setDates(undefined, ukDate(today(Date.now())), undefined);
  };
  get('wb-inclusive').addEventListener('change', () => {
    breakdownPage = 0;
    setDates(undefined, undefined, input('wb-inclusive').checked ? 'yes' : 'no');
  });
  document.querySelectorAll<HTMLButtonElement>('[data-wb-days]').forEach((btn) => {
    btn.onclick = () => {
      const n = Number(btn.dataset.wbDays);
      let startIso: string;
      try {
        startIso = parseUkDate(input('amount').value);
      } catch {
        startIso = today(Date.now());
      }
      breakdownPage = 0;
      setDates(ukDate(startIso), ukDate(shift(startIso, n)), undefined);
    };
  });
  get('wb-swap-inline').onclick = triggerSwap;
}

export function resetWeeksBetweenUI() {
  breakdownPage = 0;
  input('wb-inclusive').checked = false;
  setDisclosure('wb-calc-toggle', 'wb-calc-body', false, 'Show calculation ↓', 'Hide calculation ↑');
  setDisclosure('wb-break-toggle', 'wb-break-body', false, 'View weekly breakdown', 'Hide weekly breakdown');
}

export function renderWeeksBetween(v: Values, answer?: Answer) {
  const summary = get('wb-summary');
  const reversedNote = get('wb-reversed');
  const calcBody = get('wb-calc-body');
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;

  // Clear stale chart highlight
  for (const tr of Array.from(table.tBodies[0].rows)) {
    tr.removeAttribute('aria-current');
  }

  if (!answer) {
    lastRange = undefined;
    summary.hidden = true;
    reversedNote.hidden = true;
    calcBody.replaceChildren();
    renderBreakdown();
    document.querySelectorAll<HTMLButtonElement>('[data-wb-days]').forEach((b) =>
      b.setAttribute('aria-pressed', 'false'),
    );
    return;
  }

  const r = computeWeeksBetween(v.amount, v.endDate, v.inclusive === 'yes');
  lastRange = { earlierIso: r.earlierIso, totalDays: r.totalDays };
  summary.hidden = false;
  get('wb-days').textContent = `${r.totalDays.toLocaleString('en-GB')} ${r.totalDays === 1 ? 'day' : 'days'}`;
  get('wb-dec').textContent = `${r.decimalWeeks} ${r.totalDays === 7 ? 'week' : 'weeks'}`;
  reversedNote.hidden = !r.reversed;

  // Highlight shortcut chip if elapsed matches exact shortcut
  document.querySelectorAll<HTMLButtonElement>('[data-wb-days]').forEach((b) => {
    b.setAttribute('aria-pressed', String(!r.reversed && r.elapsed === Number(b.dataset.wbDays)));
  });

  // Calculation steps
  const s = weeksCalculationSteps(v);
  calcBody.replaceChildren();
  const h = document.createElement('p');
  h.className = 'font-semibold';
  h.textContent = s.rangeLabel;
  const s1t = document.createElement('p');
  s1t.className = 'font-semibold mt-2';
  s1t.textContent = 'Step 1 — Count the days between the dates';
  const s1 = document.createElement('p');
  s1.textContent = s.step1;
  const s2t = document.createElement('p');
  s2t.className = 'font-semibold mt-2';
  s2t.textContent = 'Step 2 — Divide by seven';
  const s2 = document.createElement('p');
  s2.className = 'font-semibold';
  s2.textContent = s.step2Eq;
  const c = document.createElement('p');
  c.className = 'font-bold mt-2';
  c.textContent = s.conclusion;
  calcBody.append(h, s1t, s1, s2t, s2, c);

  if (get('wb-break-toggle').getAttribute('aria-expanded') === 'true') {
    renderBreakdown();
  }

  // Highlight exact matching row in reference table
  for (const tr of Array.from(table.tBodies[0].rows)) {
    if (tr.cells[0].textContent === String(r.totalDays)) {
      tr.setAttribute('aria-current', 'true');
    }
  }
}
