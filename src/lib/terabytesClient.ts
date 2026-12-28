import {
  storageUnits,
  tbCalculation,
  tbChart,
  tbChartTitle,
  tbComparison,
  tbPresets,
  tbUnitsText,
} from './terabytes';
import { exact } from './exact';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;

function bindToggle(btnId: string, panelId: string, closedLabel: string, openLabel: string) {
  const btn = get(btnId);
  const panel = get(panelId);
  btn.onclick = () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? openLabel : closedLabel;
    panel.hidden = !open;
  };
}

export function bindTerabytesDisclosures() {
  bindToggle('calc-toggle', 'calc-body', 'Show calculation', 'Hide calculation');
  bindToggle('compare-toggle', 'compare-body', 'Show storage comparison', 'Hide storage comparison');
}

export function resetTerabytesDisclosures() {
  for (const [btnId, panelId, label] of [
    ['calc-toggle', 'calc-body', 'Show calculation'],
    ['compare-toggle', 'compare-body', 'Show storage comparison'],
  ]) {
    get(btnId).setAttribute('aria-expanded', 'false');
    get(btnId).textContent = label;
    get(panelId).hidden = true;
  }
}

export function renderTerabytes(v: Values, answer?: Answer) {
  const reverse = v.direction === 'reverse';
  const mode = v.mode === 'binary' ? 'binary' : 'decimal';
  const [small, big] = storageUnits(mode);
  const unit = reverse ? big : small;

  get('tb-disclosures').hidden = !answer;
  if (answer) {
    get('detail').textContent = answer.detail;
    get('breakdown').textContent = tbUnitsText(v);

    const calc = tbCalculation(v);
    get('calc-heading').textContent = calc.heading;
    get('calc-formula').textContent = calc.formula;
    get('calc-start').textContent = calc.start;
    get('calc-step2-title').textContent = calc.step2Title;
    get('calc-step2-note').textContent = calc.step2Note;
    get('calc-equation').textContent = calc.equation;
    get('calc-result').textContent = calc.result;

    const comp = tbComparison(v);
    get('compare-summary').textContent = comp.summary;
    get('compare-fill').style.width = comp.fill + '%';
    const bar = get('compare-bar');
    bar.setAttribute('aria-valuenow', String(Math.round(comp.fill)));
    bar.setAttribute('aria-valuetext', comp.ariaText);
    get('compare-percent').textContent = comp.percentText;
    get('compare-detail').textContent = comp.detail;
  } else {
    get('detail').textContent = '';
    get('breakdown').textContent = '';
  }

  // Always show direction- & mode-specific presets (fixes live issue #1)
  const presetBox = get('presets');
  presetBox.hidden = false;
  const presets = tbPresets(mode, reverse);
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

  // Dynamic 4-state conversion chart & jump link (fixes live issues #2 & #3)
  const title = tbChartTitle(mode, reverse);
  get('chart-link').textContent = title + ' ↓';
  get('caption-0').textContent = title;
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
  const chartKey = mode + '-' + (reverse ? 'reverse' : 'forward');
  if (table.dataset.chart !== chartKey) {
    const grid = tbChart(mode, reverse);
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
