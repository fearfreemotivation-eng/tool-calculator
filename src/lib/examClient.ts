import {
  examCalculationSteps,
  examChartRows,
  examComparisonRows,
  timing,
} from './exam';
import { exact } from './exact';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;

function setDisclosure(btnId: string, panelId: string, open: boolean, closed: string, openLabel: string) {
  get(btnId).setAttribute('aria-expanded', String(open));
  get(btnId).textContent = open ? openLabel : closed;
  get(panelId).hidden = !open;
}

export function bindExamUI() {
  get('ex-calc-toggle').onclick = () => {
    const next = get('ex-calc-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('ex-calc-toggle', 'ex-calc-body', next, 'Show calculation ↓', 'Hide calculation ↑');
  };
  get('ex-cmp-toggle').onclick = () => {
    const next = get('ex-cmp-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('ex-cmp-toggle', 'ex-cmp-body', next, 'Compare exam finish times', 'Hide finish time comparison');
  };
  document.querySelectorAll<HTMLButtonElement>('[data-ex-dur]').forEach((btn) => {
    btn.onclick = () => {
      const [h, m] = btn.dataset.exDur!.split(':');
      input('amount').value = h;
      input('minutes').value = m;
      input('amount').dispatchEvent(new Event('input', { bubbles: true }));
    };
  });
  document.querySelectorAll<HTMLAnchorElement>('a[href="#ex-compare"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      setDisclosure('ex-cmp-toggle', 'ex-cmp-body', true, 'Compare exam finish times', 'Hide finish time comparison');
      get('ex-cmp-toggle').focus();
      get('ex-compare').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
}

export function resetExamUI() {
  setDisclosure('ex-calc-toggle', 'ex-calc-body', false, 'Show calculation ↓', 'Hide calculation ↑');
  setDisclosure('ex-cmp-toggle', 'ex-cmp-body', false, 'Compare exam finish times', 'Hide finish time comparison');
}

export function renderExam(v: Values, answer?: Answer) {
  const summary = get('ex-summary');
  const breaksNote = get('ex-breaks-note');
  const calcBody = get('ex-calc-body');

  // Highlight active duration presets
  const hTrim = v.amount.trim();
  const mTrim = v.minutes.trim();
  document.querySelectorAll<HTMLButtonElement>('[data-ex-dur]').forEach((btn) => {
    const [h, m] = btn.dataset.exDur!.split(':');
    const curSec = /^\d+$/.test(hTrim || '0') && /^\d+$/.test(mTrim || '0') && (hTrim || mTrim)
      ? Number(hTrim || '0') * 3600 + Number(mTrim || '0') * 60
      : -1;
    btn.setAttribute('aria-pressed', String(curSec === Number(h) * 3600 + Number(m) * 60));
  });

  // Update percentage presets aria-pressed
  document.querySelectorAll<HTMLButtonElement>('#presets button').forEach((btn) => {
    let pressed = false;
    try {
      pressed = !!answer && exact(v.rate).full(false) === btn.dataset.preset;
    } catch { pressed = false; }
    btn.setAttribute('aria-pressed', String(pressed));
  });

  if (!answer) {
    summary.hidden = true;
    breaksNote.hidden = true;
    calcBody.replaceChildren();
    (get('ex-cmp-table') as HTMLTableElement).tBodies[0].replaceChildren();
    return;
  }

  const t = timing(v.amount, v.minutes, v.rate, v.start);
  summary.hidden = false;
  breaksNote.hidden = !v.start.trim();
  get('ex-total').textContent = t.totalNatural;
  get('ex-finish-row').hidden = !v.start.trim();
  get('ex-finish').textContent = t.finishCompact;

  // Dynamic calculation steps
  const s = examCalculationSteps(v.amount, v.minutes, v.rate, v.start);
  calcBody.replaceChildren();
  const parts: [string, string][] = [
    ['How we calculated your extra time', ''],
    ['Step 1 — Convert your exam length into minutes', ''],
    ['', s.step1Note],
    [s.step1Eq, ''],
    [s.step2Title, ''],
    ['', s.step2Note],
    [s.step2Eq, ''],
    ['Step 3 — Add your extra time', ''],
    [s.step3Eq, ''],
    ...(s.finishLine ? [['', s.finishLine] as [string, string]] : []),
  ];
  for (const [bold, plain] of parts) {
    const p = document.createElement('p');
    if (bold) {
      p.className = 'font-semibold' + (bold.startsWith('Step ') ? ' mt-2' : '');
      p.textContent = bold;
    } else {
      p.className = plain === s.finishLine ? 'mt-2 text-muted' : '';
      p.textContent = plain;
    }
    calcBody.append(p);
  }

  // Dynamic comparison table
  get('ex-cmp-col3').textContent = v.start.trim() ? 'Finish time' : 'Total time';
  const cmpBody = (get('ex-cmp-table') as HTMLTableElement).tBodies[0];
  cmpBody.replaceChildren();
  for (const row of examComparisonRows(v.amount, v.minutes, v.rate, v.start)) {
    const tr = cmpBody.insertRow();
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = row.label;
    const td1 = document.createElement('td');
    td1.textContent = row.added;
    const td2 = document.createElement('td');
    td2.textContent = row.end;
    tr.append(th, td1, td2);
    if (row.isSelected) tr.setAttribute('aria-current', 'true');
  }

  // Dynamic 16-row conversion chart
  const rateLabel = t.rateEx.full();
  get('caption-0').textContent = `Extra time conversion chart (${rateLabel}%)`;
  const chartTable = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
  const chartBody = chartTable.tBodies[0];
  chartBody.replaceChildren();
  for (const [len, extra, total] of examChartRows(v.rate)) {
    const tr = chartBody.insertRow();
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = len;
    const td1 = document.createElement('td');
    td1.textContent = extra;
    const td2 = document.createElement('td');
    td2.textContent = total;
    tr.append(th, td1, td2);
    if (len === t.paperNatural) tr.setAttribute('aria-current', 'true');
  }
}
