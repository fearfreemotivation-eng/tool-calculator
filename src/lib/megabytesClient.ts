import {
  mbByteLabel,
  mbChart,
  mbChartTitle,
  mbCompareLines,
  mbFractionalNote,
  mbPresets,
  mbUnitsText,
} from './megabytes';
import { exact } from './exact';
import { quantities } from './display';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;

export function renderMegabytes(v: Values, answer?: Answer) {
  const reverse = v.direction === 'reverse';
  const unit = v.unit === 'MiB' ? 'MiB' : 'MB';

  // Keep Copy button label consistent in both modes
  const copyLabel = get('copy').querySelector('span:first-of-type');
  if (copyLabel) copyLabel.textContent = reverse ? 'Copy' : 'Copy number';

  // Override result display to use 'byte' / 'bytes' in forward mode
  const result = get('result');
  if (answer && !reverse) {
    const label = mbByteLabel(v.amount, unit);
    result.dataset.value = label;
    result.replaceChildren();
    quantities(label).forEach(({ digits, unit: word }, i) => {
      const span = document.createElement('span');
      const small = document.createElement('small');
      small.textContent = '\u00a0' + word;
      span.append(digits, small);
      result.append(i ? ' ' : '', span);
    });
  }

  // Detail & More units & Compare MB and MiB
  const note = answer ? (reverse ? 'Enter a whole number of bytes.' : mbFractionalNote(v)) : '';
  get('detail').textContent = note;
  get('units').hidden = !answer || reverse;
  get('compare-mb').hidden = !answer || reverse;
  if (answer && !reverse) {
    get('breakdown').textContent = mbUnitsText(v);
    get('compare-mb-body').querySelector('.compare-lines')!.textContent =
      mbCompareLines(v.amount).join('\n');
  } else {
    get('breakdown').textContent = '';
  }

  // Direction- & unit-specific presets (always visible and balanced!)
  const presetBox = get('presets');
  presetBox.hidden = false;
  const presetList = mbPresets(reverse, unit);
  const buttons = presetBox.querySelectorAll<HTMLButtonElement>('button');
  presetList.forEach(([label, value], i) => {
    const btn = buttons[i];
    if (!btn) return;
    btn.textContent = label;
    btn.dataset.preset = value;
    btn.setAttribute('aria-label', label);
    let matches = false;
    if (answer) {
      try {
        matches = exact(v.amount).full(false) === exact(value).full(false);
      } catch {
        matches = false;
      }
    }
    btn.setAttribute('aria-pressed', String(matches));
  });

  // Dynamic conversion chart & jump link
  const title = mbChartTitle(reverse, unit);
  get('chart-link').textContent = title + ' ↓';
  get('caption-0').textContent = title;
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
  const chartKey = (reverse ? 'reverse-' : 'forward-') + unit;
  if (table.dataset.chart !== chartKey) {
    const grid = mbChart(reverse, unit);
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
    for (const [first, ...rest] of grid.rows) {
      const row = body.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = first;
      row.append(th);
      for (const cell of rest) {
        const td = document.createElement('td');
        td.textContent = cell;
        row.append(td);
      }
    }
  }
  for (const row of table.tBodies[0].rows) {
    if (answer && row.cells[0].textContent === answer.key)
      row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  }
}
