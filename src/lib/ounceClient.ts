import { chartTitle, ounceAmount, ounceChart, type ounceReading } from './fluidOz';
import type { Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;

export function renderOunces(v: Values, answer?: ReturnType<typeof ounceReading>) {
  const reverse = v.direction === 'reverse';
  const weight = v.mode === 'weight';
  const name = v.ingredient === 'Custom' ? 'Custom density' : v.ingredient;
  get('quick-foods').hidden = !weight;
  for (const button of get('quick-foods').querySelectorAll('button'))
    button.setAttribute('aria-pressed', String(button.dataset.ingredient === v.ingredient));

  get('uk-label').textContent = weight ? name : 'UK fluid ounce';
  get('copy').setAttribute('aria-label', 'Copy ' + (weight ? name : 'UK') + ' result');
  get('us-reading').hidden = weight;
  get('us-result').textContent = answer?.american ?? '';
  (get('us-copy') as HTMLButtonElement).disabled = !answer || weight;
  get('detail').textContent = answer?.note ?? '';
  get('units').hidden = !answer;
  get('breakdown').textContent = answer?.detail ?? '';
  get('chart-link').textContent = chartTitle(reverse) + ' ↓';
  get('caption-0').textContent = chartTitle(reverse);

  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
  const chart = JSON.stringify([reverse, weight, v.ingredient, v.density]);
  if (table.dataset.chart !== chart) {
    let grid;
    try {
      grid = ounceChart(v);
    } catch {
      delete table.dataset.chart;
      table.hidden = true;
      table.querySelector('[aria-current]')?.removeAttribute('aria-current');
      return;
    }
    table.hidden = false;
    table.dataset.chart = chart;
    table.dataset.columns = String(grid.headers.length);
    const body = table.tBodies[0];
    body.replaceChildren();
    for (const [i, cells] of [grid.headers, ...grid.rows].entries()) {
      const row = i ? body.insertRow() : table.tHead!.rows[0];
      row.replaceChildren();
      cells.forEach((text, j) => {
        const cell = document.createElement(i && j ? 'td' : 'th');
        if (!i || !j) cell.scope = i ? 'row' : 'col';
        cell.textContent = text;
        row.append(cell);
      });
    }
  }
  for (const row of table.tBodies[0].rows) {
    if (answer?.key === ounceAmount(row.cells[0].textContent!).full(false))
      row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  }
}
