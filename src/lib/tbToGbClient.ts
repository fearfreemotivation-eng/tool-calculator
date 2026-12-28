import {
  estimateCapacity,
  estimatorPresets,
  tbToGbCalculation,
  tbToGbChart,
  tbToGbChartTitle,
  tbToGbPresets,
  tbToGbUnitsText,
} from './tbToGb';
import { storageUnits } from './terabytes';
import { exact } from './exact';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;
const select = (id: string) => get(id) as HTMLSelectElement;

let lastValues: Values = { mode: 'decimal', direction: 'forward', amount: '1' };

function updateEstimator(v: Values, hasAnswer: boolean) {
  const errEl = get('est-error');
  const outEl = get('est-output');
  const sizeInput = input('est-size');
  const unitSelect = select('est-unit');
  sizeInput.removeAttribute('aria-invalid');
  errEl.hidden = true;
  errEl.textContent = '';

  if (!hasAnswer) {
    outEl.hidden = true;
    return;
  }
  try {
    const est = estimateCapacity(v, sizeInput.value, unitSelect.value);
    outEl.hidden = false;
    get('est-heading').textContent = est.heading;
    get('est-count').textContent = est.countText;
    const rem = get('est-remaining');
    rem.textContent = est.remainingText;
    rem.hidden = !est.remainingText;
    get('est-equation').textContent = est.equation;
  } catch (e) {
    outEl.hidden = true;
    sizeInput.setAttribute('aria-invalid', 'true');
    errEl.textContent = (e as Error).message;
    errEl.hidden = false;
  }
}

export function bindTbToGbDisclosures() {
  for (const [btnId, panelId, closed, open] of [
    ['calc-toggle', 'calc-body', 'Show calculation', 'Hide calculation'],
    ['est-toggle', 'est-body', 'Estimate storage capacity', 'Hide storage estimator'],
  ]) {
    const btn = get(btnId);
    const panel = get(panelId);
    btn.onclick = () => {
      const expanded = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(expanded));
      btn.textContent = expanded ? open : closed;
      panel.hidden = !expanded;
    };
  }
  select('est-preset').addEventListener('change', (e) => {
    const key = (e.target as HTMLSelectElement).value;
    if (key !== 'custom') {
      const preset = estimatorPresets[key];
      input('est-size').value = preset.size;
      select('est-unit').value = preset.unit;
    } else {
      input('est-size').focus();
    }
    updateEstimator(lastValues, !get('tbgb-disclosures').hidden);
  });
  input('est-size').addEventListener('input', () => {
    const size = input('est-size').value.trim();
    const unit = select('est-unit').value;
    const matched = Object.entries(estimatorPresets).find(
      ([k, p]) => k !== 'custom' && p.size === size && p.unit === unit,
    );
    select('est-preset').value = matched ? matched[0] : 'custom';
    updateEstimator(lastValues, !get('tbgb-disclosures').hidden);
  });
  select('est-unit').addEventListener('change', () => {
    const size = input('est-size').value.trim();
    const unit = select('est-unit').value;
    const matched = Object.entries(estimatorPresets).find(
      ([k, p]) => k !== 'custom' && p.size === size && p.unit === unit,
    );
    select('est-preset').value = matched ? matched[0] : 'custom';
    updateEstimator(lastValues, !get('tbgb-disclosures').hidden);
  });
}

export function resetTbToGbUI() {
  for (const [btnId, panelId, label] of [
    ['calc-toggle', 'calc-body', 'Show calculation'],
    ['est-toggle', 'est-body', 'Estimate storage capacity'],
  ]) {
    get(btnId).setAttribute('aria-expanded', 'false');
    get(btnId).textContent = label;
    get(panelId).hidden = true;
  }
  select('est-preset').value = 'photos';
  input('est-size').value = '4';
  select('est-unit').value = 'MB';
}

export function renderTbToGb(v: Values, answer?: Answer) {
  lastValues = { ...v };
  const reverse = v.direction === 'reverse';
  const mode = v.mode === 'binary' ? 'binary' : 'decimal';
  const [small, big] = storageUnits(mode);
  const unit = reverse ? small : big;

  // Input label
  const names: Record<string, string> = {
    GB: 'Gigabytes',
    TB: 'Terabytes',
    GiB: 'Gibibytes',
    TiB: 'Tebibytes',
  };
  get('amount-label').textContent = names[unit] + ' (' + unit + ')';

  get('tbgb-disclosures').hidden = !answer;
  if (answer) {
    get('detail').textContent = answer.detail;
    get('breakdown').textContent = tbToGbUnitsText(v);
    const calc = tbToGbCalculation(v);
    get('calc-heading').textContent = calc.heading;
    get('calc-formula').textContent = calc.formula;
    get('calc-start').textContent = calc.start;
    get('calc-step2-title').textContent = calc.step2Title;
    get('calc-step2-note').textContent = calc.step2Note;
    get('calc-equation').textContent = calc.equation;
    get('calc-result').textContent = calc.result;
  } else {
    get('detail').textContent = '';
    get('breakdown').textContent = '';
  }
  updateEstimator(v, !!answer);

  // Direction- & mode-specific presets
  const presetBox = get('presets');
  presetBox.hidden = false;
  const presets = tbToGbPresets(mode, reverse);
  const buttons = presetBox.querySelectorAll<HTMLButtonElement>('button');
  presets.forEach(([fullLabel, rawValue], i) => {
    const btn = buttons[i];
    if (!btn) return;
    btn.textContent = fullLabel.split(' ')[0];
    btn.dataset.preset = rawValue;
    btn.setAttribute('aria-label', fullLabel);
    let matches = false;
    if (answer) {
      try {
        matches = exact(v.amount).full(false) === exact(rawValue).full(false);
      } catch {
        matches = false;
      }
    }
    btn.setAttribute('aria-pressed', String(matches));
  });

  // Dynamic 4-state conversion chart & jump link
  const title = tbToGbChartTitle(mode, reverse);
  get('chart-link').textContent = title + ' ↓';
  get('caption-0').textContent = title;
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
  const chartKey = mode + '-' + (reverse ? 'reverse' : 'forward');
  if (table.dataset.chart !== chartKey) {
    const grid = tbToGbChart(mode, reverse);
    table.dataset.chart = chartKey;
    const headRow = table.tHead!.rows[0];
    headRow.replaceChildren();
    for (const h of grid.headers) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = h;
      headRow.append(th);
    }
    const body = table.tBodies[0];
    body.replaceChildren();
    for (const [first, second] of grid.rows) {
      const row = body.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = first;
      row.append(th);
      const td = document.createElement('td');
      td.textContent = second;
      row.append(td);
    }
  }
  const activeKey = answer ? exact(v.amount).full() + ' ' + unit : '';
  for (const row of table.tBodies[0].rows) {
    if (answer && row.cells[0].textContent === activeKey)
      row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  }
}
