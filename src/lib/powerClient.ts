import {
  currentPresets,
  powerCalculation,
  powerChart,
  powerCost,
  readPower,
  voltagePresets,
  wattPresets,
  type PowerState,
} from './power';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;

let lastState: PowerState | undefined;

function setDisclosure(btnId: string, panelId: string, open: boolean, closedLabel: string, openLabel: string) {
  get(btnId).setAttribute('aria-expanded', String(open));
  get(btnId).textContent = open ? openLabel : closedLabel;
  get(panelId).hidden = !open;
}

function updateCost() {
  const unavailable = get('cost-unavailable');
  const controls = get('cost-controls');
  const out = get('cost-output');
  const err = get('cost-error');
  const hoursEl = input('cost-hours');
  const rateEl = input('cost-rate');
  hoursEl.removeAttribute('aria-invalid');
  rateEl.removeAttribute('aria-invalid');
  err.hidden = true;
  err.textContent = '';

  if (!lastState || lastState.unknown) {
    unavailable.hidden = false;
    unavailable.textContent = !lastState
      ? 'Enter valid voltage and current values to estimate electricity cost.'
      : 'Enter a valid power factor to calculate running costs. Electricity costs cannot be estimated from apparent power (VA) alone.';
    controls.hidden = true;
    return;
  }
  unavailable.hidden = true;
  controls.hidden = false;
  try {
    const c = powerCost(lastState.watts, hoursEl.value, rateEl.value);
    out.hidden = false;
    get('cost-hour').textContent = c.hourlyText;
    get('cost-day').textContent = c.dailyText;
    get('cost-month').textContent = c.month30Text;
    get('cost-year').textContent = c.annualText;
    get('cost-kwh').textContent = c.dailyKwhText;
  } catch (e) {
    out.hidden = true;
    const msg = (e as Error).message;
    if (msg.includes('usage')) hoursEl.setAttribute('aria-invalid', 'true');
    else rateEl.setAttribute('aria-invalid', 'true');
    err.textContent = msg;
    err.hidden = false;
  }
}

export function bindPowerUI() {
  const togglePairs: [string, string, string, string][] = [
    ['pf-toggle', 'pf-body', 'What is power factor?', 'Hide power factor explanation'],
    ['calc-toggle', 'calc-body', 'Show calculation', 'Hide calculation'],
    ['cost-toggle', 'cost-body', 'How much does it cost to run?', 'Hide running cost estimate'],
  ];
  for (const [btnId, panelId, closed, open] of togglePairs) {
    get(btnId).onclick = () => {
      const next = get(btnId).getAttribute('aria-expanded') !== 'true';
      setDisclosure(btnId, panelId, next, closed, open);
    };
  }
  const vToggle = document.getElementById('volt-presets-toggle');
  if (vToggle) {
    vToggle.onclick = () => {
      const next = vToggle.getAttribute('aria-expanded') !== 'true';
      setDisclosure('volt-presets-toggle', 'volt-presets', next, 'Example voltages ↓', 'Hide example voltages ↑');
    };
  }
  for (const id of ['cost-hours', 'cost-rate']) {
    get(id).addEventListener('input', updateCost);
  }
  // Open collapsed PF disclosure when in-page anchor links to #pf-guide
  document.querySelectorAll<HTMLAnchorElement>('a[href="#pf-guide"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (get('pf-guide').hidden) return;
      e.preventDefault();
      setDisclosure('pf-toggle', 'pf-body', true, 'What is power factor?', 'Hide power factor explanation');
      get('pf-toggle').focus();
      get('pf-guide').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
}

export function resetPowerUI() {
  setDisclosure('pf-toggle', 'pf-body', false, 'What is power factor?', 'Hide power factor explanation');
  setDisclosure('calc-toggle', 'calc-body', false, 'Show calculation', 'Hide calculation');
  setDisclosure('cost-toggle', 'cost-body', false, 'How much does it cost to run?', 'Hide running cost estimate');
  const vToggle = document.getElementById('volt-presets-toggle');
  if (vToggle) {
    setDisclosure('volt-presets-toggle', 'volt-presets', false, 'Example voltages ↓', 'Hide example voltages ↑');
  }
  input('cost-hours').value = '2';
  input('cost-rate').value = '25';
}

export function renderPower(v: Values, answer?: Answer) {
  const mode = v.mode === 'dc' || v.mode === 'three' ? v.mode : 'single';
  const ac = mode !== 'dc';
  const reverse = v.direction === 'reverse';

  // Hide PF explanation & helper in DC mode
  get('pf-guide').hidden = !ac;
  get('amount-help').hidden = !ac;
  if (ac) {
    get('amount-help').textContent =
      'Not sure about the power factor? Check your appliance label or leave this field blank to see apparent power (VA).';
  }
  input('amount').setAttribute('aria-describedby', ac ? 'amount-help error' : 'error');

  // Context-sensitive voltage preset buttons
  const vBox = document.getElementById('volt-presets');
  if (vBox) {
    const list = voltagePresets[mode];
    const btns = Array.from(vBox.querySelectorAll<HTMLButtonElement>('button'));
    const curV = Number(v.volts.replaceAll(',', ''));
    list.forEach((volts, i) => {
      const btn = btns[i];
      if (!btn) return;
      btn.textContent = volts + ' V';
      btn.dataset.volts = String(volts);
      btn.setAttribute('aria-label', `${volts} volts (example)`);
      btn.setAttribute('aria-pressed', String(Number.isFinite(curV) && curV === volts));
      btn.onclick = () => {
        input('volts').value = String(volts);
        input('volts').dispatchEvent(new Event('input', { bubbles: true }));
      };
    });
  }

  // Direction-specific current/power presets
  const presetBox = get('presets');
  presetBox.hidden = false;
  const presets = reverse ? wattPresets : currentPresets;
  const pBtns = Array.from(presetBox.querySelectorAll<HTMLButtonElement>('button'));
  const curAmt = Number(v.amount.replaceAll(',', ''));
  presets.forEach(([fullLabel, raw], i) => {
    const btn = pBtns[i];
    if (!btn) return;
    btn.textContent = fullLabel;
    btn.dataset.preset = raw;
    btn.setAttribute('aria-label', fullLabel);
    btn.setAttribute('aria-pressed', String(!!answer && Number.isFinite(curAmt) && curAmt === Number(raw)));
  });

  // Calculation disclosure & state
  try {
    lastState = answer ? readPower(v) : undefined;
  } catch {
    lastState = undefined;
  }
  if (lastState) {
    const calc = powerCalculation(lastState);
    get('calc-heading').textContent = calc.heading;
    get('calc-formula').textContent = calc.formula;
    const stepsEl = get('calc-steps');
    stepsEl.replaceChildren();
    for (const step of calc.steps) {
      const wrap = document.createElement('div');
      wrap.className = 'mt-2';
      const t = document.createElement('p');
      t.className = 'font-semibold';
      t.textContent = step.title;
      wrap.append(t);
      if (step.note) {
        const note = document.createElement('p');
        note.className = 'text-muted';
        note.textContent = step.note;
        wrap.append(note);
      }
      const eq = document.createElement('p');
      eq.className = 'calc-eq';
      eq.textContent = step.equation;
      wrap.append(eq);
      stepsEl.append(wrap);
    }
    get('calc-result').textContent = calc.result;
  } else {
    get('calc-heading').textContent = '';
    get('calc-formula').textContent = '';
    get('calc-steps').replaceChildren();
    get('calc-result').textContent = '';
  }
  updateCost();

  // Dynamic 15-row reference chart
  const chart = powerChart(v);
  get('caption-0').textContent = chart.title;
  get('chart-link').textContent = chart.linkLabel;
  const chartCaption = document.getElementById('power-chart-caption');
  if (chartCaption) chartCaption.textContent = chart.caption;
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
  if (table.dataset.chart !== chart.key) {
    table.dataset.chart = chart.key;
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
  for (const row of table.tBodies[0].rows) {
    if (chart.activeKey && row.cells[0].textContent === chart.activeKey)
      row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  }
}
