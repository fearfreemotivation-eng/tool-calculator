import {
  computeGraduation,
  graduationPresets,
  graduationSteps,
  graduationTableRows,
  parseExactIso,
  type GraduationOptions,
} from './graduation';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;

function setDisclosure(btnId: string, panelId: string, open: boolean, closed: string, openLabel: string) {
  get(btnId).setAttribute('aria-expanded', String(open));
  get(btnId).textContent = open ? openLabel : closed;
  get(panelId).hidden = !open;
}

function readWholeOpt(id: string, label: string): number {
  const el = document.getElementById(id) as HTMLInputElement | null;
  if (!el) return 0;
  const s = el.value.trim();
  if (!s) return 0;
  if (!/^\d+$/.test(s)) throw Error(`Enter a whole number of months for ${label}.`);
  const n = Number(s);
  if (n < 0 || n > 120) throw Error(`Enter ${label} between 0 and 120 months.`);
  return n;
}

export function readGraduationOpts(mode: string): GraduationOptions {
  const opts: GraduationOptions = {
    placementMonths: readWholeOpt('gr-placement', 'placement year'),
    foundationMonths: readWholeOpt('gr-foundation', 'foundation year'),
    breakMonths: readWholeOpt('gr-break', 'study break'),
  };
  const exactToggle = document.getElementById('gr-use-exact') as HTMLInputElement | null;
  const exactInput = document.getElementById('gr-exact-date') as HTMLInputElement | null;
  if (mode === 'calendar' && exactToggle?.checked && exactInput?.value.trim()) {
    opts.exactStart = parseExactIso(exactInput.value);
  }
  return opts;
}

export function bindGraduationUI(rerender: () => void) {
  get('gr-calc-toggle').onclick = () => {
    const next = get('gr-calc-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('gr-calc-toggle', 'gr-calc-body', next, 'Show calculation ↓', 'Hide calculation ↑');
  };
  get('gr-timeline-toggle').onclick = () => {
    const next = get('gr-timeline-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('gr-timeline-toggle', 'gr-timeline-body', next, 'Your course timeline', 'Hide course timeline');
  };
  for (const id of ['gr-placement', 'gr-foundation', 'gr-break', 'gr-exact-date']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', rerender);
  }
  const exactToggle = document.getElementById('gr-use-exact') as HTMLInputElement | null;
  if (exactToggle) {
    exactToggle.addEventListener('change', rerender);
  }
  document.querySelectorAll<HTMLButtonElement>('#presets button').forEach((btn) => {
    btn.onclick = () => {
      input('years').value = btn.dataset.preset!;
      input('extraMonths').value = '0';
      input('years').dispatchEvent(new Event('input', { bubbles: true }));
    };
  });
}

export function resetGraduationUI() {
  setDisclosure('gr-calc-toggle', 'gr-calc-body', false, 'Show calculation ↓', 'Hide calculation ↑');
  setDisclosure('gr-timeline-toggle', 'gr-timeline-body', false, 'Your course timeline', 'Hide course timeline');
  for (const id of ['gr-placement', 'gr-foundation', 'gr-break']) {
    const el = document.getElementById(id) as HTMLInputElement | null;
    if (el) el.value = '0';
  }
  const exactToggle = document.getElementById('gr-use-exact') as HTMLInputElement | null;
  if (exactToggle) exactToggle.checked = false;
  const exactInput = document.getElementById('gr-exact-date') as HTMLInputElement | null;
  if (exactInput) exactInput.value = '23/09/2024';
  const adj = document.getElementById('gr-adjust') as HTMLDetailsElement | null;
  if (adj) adj.open = false;
}

export function renderGraduation(v: Values, answer?: Answer) {
  const exactRow = document.getElementById('gr-exact-wrap');
  const exactToggle = document.getElementById('gr-use-exact') as HTMLInputElement | null;
  const exactInputWrap = document.getElementById('gr-exact-input-wrap');
  const adjErr = document.getElementById('gr-adj-error');
  const isCalendar = v.mode === 'calendar';

  if (exactRow) exactRow.hidden = !isCalendar;
  if (exactInputWrap) exactInputWrap.hidden = !isCalendar || !exactToggle?.checked;
  if (adjErr) {
    adjErr.hidden = true;
    adjErr.textContent = '';
  }

  get('amount-help').textContent = isCalendar
    ? 'Calendar mode adds the exact entered years and months to your starting month or date.'
    : 'The default June completion month is an editable example — adjust it to match your course.';

  const card = get('gr-progress-card');
  const calcBody = get('gr-calc-body');
  const tlList = get('gr-timeline-list');
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;

  // Preset highlights
  document.querySelectorAll<HTMLButtonElement>('#presets button').forEach((btn) => {
    btn.setAttribute(
      'aria-pressed',
      String(!!answer && v.years.trim() === btn.dataset.preset && Number(v.extraMonths || '0') === 0),
    );
  });

  if (!answer) {
    card.hidden = true;
    calcBody.replaceChildren();
    tlList.replaceChildren();
    for (const tr of Array.from(table.tBodies[0].rows)) tr.removeAttribute('aria-current');
    return;
  }

  let opts: GraduationOptions = {};
  try {
    opts = readGraduationOpts(v.mode);
  } catch (e) {
    if (adjErr) {
      adjErr.textContent = (e as Error).message;
      adjErr.hidden = false;
    }
    card.hidden = true;
    calcBody.replaceChildren();
    tlList.replaceChildren();
    return;
  }

  const g = computeGraduation(v, Date.now(), opts);
  const resultEl = get('result');
  resultEl.textContent = g.endLabel;
  resultEl.dataset.value = g.endLabel;
  get('detail').textContent = g.courseBadge;

  card.hidden = false;
  get('gr-p-start').textContent = g.startLabel;
  get('gr-p-end').textContent = g.endLabel;
  const pct = Math.round(g.progressPct);
  get('gr-bar').setAttribute('aria-valuenow', String(pct));
  get('gr-bar-fill').style.width = `${g.progressPct.toFixed(1)}%`;
  get('gr-remaining').textContent = g.remainingText;
  get('gr-pct').textContent = `${pct}% elapsed`;

  // Calculation disclosure
  const s = graduationSteps(v, Date.now(), opts);
  calcBody.replaceChildren();
  const h = document.createElement('p');
  h.className = 'font-semibold';
  h.textContent = 'How we estimated your graduation date';
  calcBody.append(h);
  for (const line of s.lines) {
    const p = document.createElement('p');
    p.className = 'mt-1';
    p.textContent = line;
    calcBody.append(p);
  }
  const c = document.createElement('p');
  c.className = 'font-bold mt-2';
  c.textContent = s.conclusion;
  calcBody.append(c);

  // Course timeline
  tlList.replaceChildren();
  for (const row of g.timeline) {
    const div = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = row.label;
    const dd = document.createElement('dd');
    dd.textContent = row.range;
    div.append(dt, dd);
    tlList.append(div);
  }

  // Dynamic graduation-year table
  const rows = graduationTableRows(v);
  const body = table.tBodies[0];
  body.replaceChildren();
  rows.forEach(([dur, finish], idx) => {
    const tr = body.insertRow();
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = dur;
    const td = document.createElement('td');
    td.textContent = finish;
    tr.append(th, td);
    if (g.extraMonths === 0 && g.adjustMonths === 0 && g.years === graduationPresets[idx]) {
      tr.setAttribute('aria-current', 'true');
    }
  });
}
