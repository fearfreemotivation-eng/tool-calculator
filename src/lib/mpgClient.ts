import {
  drivingRange,
  journeyCost,
  mpgCalculation,
  mpgChart,
  mpgComparison,
  mpgForwardPresets,
  mpgReversePresets,
} from './mpg';
import { exact } from './exact';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;
const select = (id: string) => get(id) as HTMLSelectElement;

let lastValues: Values = { direction: 'forward', gallon: 'UK', amount: '40', places: '2' };
let hasValidAnswer = true;

function setDisclosure(btnId: string, panelId: string, open: boolean, closed: string, openLabel: string) {
  get(btnId).setAttribute('aria-expanded', String(open));
  get(btnId).textContent = open ? openLabel : closed;
  get(panelId).hidden = !open;
}

function updateJourney() {
  const unavail = get('jcost-unavailable');
  const controls = get('jcost-controls');
  const out = get('j-output');
  const err = get('j-error');
  err.hidden = true;
  err.textContent = '';
  input('j-dist').removeAttribute('aria-invalid');
  input('j-price').removeAttribute('aria-invalid');

  let zero = false;
  if (hasValidAnswer) {
    try {
      zero = exact(lastValues.amount).n === 0n;
    } catch {
      zero = true;
    }
  }
  if (!hasValidAnswer || zero) {
    unavail.hidden = false;
    controls.hidden = true;
    return;
  }
  unavail.hidden = true;
  controls.hidden = false;
  const isReturn = select('j-trip').value === 'return';
  try {
    const c = journeyCost(lastValues, input('j-dist').value, select('j-unit').value, input('j-price').value, isReturn);
    out.hidden = false;
    get('j-litres').textContent = c.litresText;
    get('j-cost-label').textContent = isReturn ? 'Return journey cost' : 'Estimated journey cost';
    get('j-cost').textContent = c.costText;
    get('j-mile').textContent = c.perMileText;
    get('j-km').textContent = c.perKmText;
    get('j-return-row').hidden = isReturn;
    get('j-return').textContent = c.returnCostText;
  } catch (e) {
    out.hidden = true;
    const msg = (e as Error).message;
    if (msg.includes('price')) input('j-price').setAttribute('aria-invalid', 'true');
    else input('j-dist').setAttribute('aria-invalid', 'true');
    err.textContent = msg;
    err.hidden = false;
  }
}

function updateRange() {
  const err = get('r-error');
  const out = get('r-output');
  err.hidden = true;
  err.textContent = '';
  input('r-litres').removeAttribute('aria-invalid');

  document.querySelectorAll<HTMLButtonElement>('[data-fuel]').forEach((btn) => {
    const match = input('r-litres').value.trim() === btn.dataset.fuel;
    btn.setAttribute('aria-pressed', String(match));
  });

  if (!hasValidAnswer) {
    out.hidden = true;
    return;
  }
  try {
    const r = drivingRange(lastValues, input('r-litres').value);
    out.hidden = false;
    get('r-km').textContent = r.kmText;
    get('r-miles').textContent = r.milesText;
  } catch (e) {
    out.hidden = true;
    input('r-litres').setAttribute('aria-invalid', 'true');
    err.textContent = (e as Error).message;
    err.hidden = false;
  }
}

export function bindMpgUI() {
  for (const [btnId, panelId, closed, open] of [
    ['cmp-toggle', 'cmp-body', 'Compare UK and US MPG', 'Hide UK and US comparison'],
    ['calc-toggle', 'calc-body', 'Show calculation', 'Hide calculation'],
    ['cost-toggle', 'cost-body', 'How much will my journey cost?', 'Hide journey cost'],
    ['range-toggle', 'range-body', 'How far can I drive?', 'Hide driving range'],
  ]) {
    get(btnId).onclick = () => {
      const next = get(btnId).getAttribute('aria-expanded') !== 'true';
      setDisclosure(btnId, panelId, next, closed, open);
    };
  }
  for (const id of ['j-dist', 'j-unit', 'j-price', 'j-trip']) {
    get(id).addEventListener('input', updateJourney);
    get(id).addEventListener('change', updateJourney);
  }
  get('r-litres').addEventListener('input', updateRange);
  document.querySelectorAll<HTMLButtonElement>('[data-fuel]').forEach((btn) => {
    btn.onclick = () => {
      input('r-litres').value = btn.dataset.fuel!;
      updateRange();
    };
  });
  document.querySelectorAll<HTMLAnchorElement>('a[href="#journey-cost"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      setDisclosure('cost-toggle', 'cost-body', true, 'How much will my journey cost?', 'Hide journey cost');
      get('cost-toggle').focus();
      get('journey-cost').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
}

export function resetMpgUI() {
  setDisclosure('cmp-toggle', 'cmp-body', false, 'Compare UK and US MPG', 'Hide UK and US comparison');
  setDisclosure('calc-toggle', 'calc-body', false, 'Show calculation', 'Hide calculation');
  setDisclosure('cost-toggle', 'cost-body', false, 'How much will my journey cost?', 'Hide journey cost');
  setDisclosure('range-toggle', 'range-body', false, 'How far can I drive?', 'Hide driving range');
  input('j-dist').value = '100';
  select('j-unit').value = 'miles';
  input('j-price').value = '145';
  select('j-trip').value = 'one';
  input('r-litres').value = '50';
}

export function renderMpg(v: Values, answer?: Answer) {
  lastValues = { ...v };
  hasValidAnswer = !!answer;
  const reverse = v.direction === 'reverse';
  const gallon = v.gallon === 'US' ? 'US' : 'UK';

  get('amount-label').textContent = reverse ? 'Kilometres per litre (km/L)' : 'Miles per gallon (MPG)';
  get('amount-help').textContent = reverse
    ? 'Choose UK MPG or US MPG to convert km/L into the matching gallon standard.'
    : 'Choose UK MPG for a British fuel economy figure or US MPG for an American one.';

  // Direction-specific presets
  const presetBox = get('presets');
  presetBox.hidden = false;
  const list = reverse ? mpgReversePresets : mpgForwardPresets;
  const unit = reverse ? 'km/L' : `${gallon} MPG`;
  const btns = presetBox.querySelectorAll<HTMLButtonElement>('button');
  list.forEach(([label, raw], i) => {
    const btn = btns[i];
    if (!btn) return;
    btn.textContent = label;
    btn.dataset.preset = raw;
    btn.setAttribute('aria-label', `${label} ${unit}`);
    let pressed = false;
    if (answer) {
      try {
        pressed = exact(v.amount).full(false) === exact(raw).full(false);
      } catch {
        pressed = false;
      }
    }
    btn.setAttribute('aria-pressed', String(pressed));
  });

  if (answer) {
    const cmp = mpgComparison(v);
    get('cmp-a-title').textContent = cmp.sameNumTitle;
    get('cmp-a-1').textContent = cmp.sameNumA;
    get('cmp-a-2').textContent = cmp.sameNumB;
    get('cmp-b-title').textContent = cmp.samePhysTitle;
    get('cmp-b').textContent = cmp.samePhys;

    const calc = mpgCalculation(v);
    get('calc-heading').textContent = calc.heading;
    const stepsEl = get('calc-steps');
    stepsEl.replaceChildren();
    for (const s of calc.steps) {
      const wrap = document.createElement('div');
      wrap.className = 'mt-2';
      const t = document.createElement('p');
      t.className = 'font-semibold';
      t.textContent = s.title;
      wrap.append(t);
      if (s.note) {
        const note = document.createElement('p');
        note.className = 'text-muted';
        note.textContent = s.note;
        wrap.append(note);
      }
      const eq = document.createElement('p');
      eq.className = 'font-semibold';
      eq.textContent = s.eq;
      wrap.append(eq);
      stepsEl.append(wrap);
    }
    get('calc-result').textContent = calc.result;
  } else {
    for (const id of ['cmp-a-title', 'cmp-a-1', 'cmp-a-2', 'cmp-b-title', 'cmp-b', 'calc-heading', 'calc-result'])
      get(id).textContent = '';
    get('calc-steps').replaceChildren();
  }

  updateJourney();
  updateRange();

  // Dynamic 15-row chart with active gallon column highlight
  const chart = mpgChart(reverse);
  get('caption-0').textContent = chart.title;
  get('chart-link').textContent = chart.linkLabel;
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
  const chartKey = reverse ? 'reverse' : 'forward';
  if (table.dataset.chart !== chartKey) {
    table.dataset.chart = chartKey;
    const headRow = table.tHead!.rows[0];
    headRow.replaceChildren();
    for (const h of chart.headers) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = h;
      headRow.append(th);
    }
    const body = table.tBodies[0];
    body.replaceChildren();
    for (const [first, second, third] of chart.rows) {
      const row = body.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = first;
      row.append(th);
      for (const cell of [second, third]) {
        const td = document.createElement('td');
        td.textContent = cell;
        row.append(td);
      }
    }
  }
  const activeCol = gallon === 'UK' ? 1 : 2;
  table.dataset.activeCol = String(activeCol);
  const activeKey = answer ? exact(v.amount).full() : '';
  for (const row of table.tBodies[0].rows) {
    if (activeKey && row.cells[0].textContent === activeKey)
      row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  }
}
