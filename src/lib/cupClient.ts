import {
  cupPresets,
  mlPresets,
  cupTable,
  type mlReading,
  cupSize,
} from './cupMeasures';
import { updateMassChart } from './massChart';
import type { Values } from './toolForm';
const get = (id: string) => document.getElementById(id)!;
type Reading = ReturnType<typeof mlReading>;

export function drawCups({ cups, size, quantity }: Pick<Reading,'cups'|'size'|'quantity'>,unit='ml') {
  const whole = cups.floor();
  const rest = cups.minus(whole);
  const percent = rest.times(100);
  const height = Number(percent.show(12, false));
  get('cup-full').hidden = !whole;
  get('cup-part').hidden = !!whole && !rest.n;
  get('cup-count').textContent = '× ' + whole.toLocaleString('en-GB');
  const fill = get('cup-part').querySelector('rect.liquid')!;
  fill.setAttribute('height', String(height));
  fill.setAttribute('y', String(110 - height));
  const parts = [];
  if (whole)
    parts.push(
      whole.toLocaleString('en-GB') + ' full cup' + (whole === 1n ? '' : 's'),
    );
  if (rest.n || !whole)
    parts.push(
      percent.show(3) + '% of ' + (whole ? 'another' : 'one') + ' cup',
    );
  get('cup-caption').textContent =
    quantity.show(4) +
    ' '+unit+' · ' +
    parts.join(' and ') +
    ' (' +
    (unit==='ml'?size.full():size.show(2)) +
    ' '+unit+' per cup).';
}

export function renderCups(v: Values, answer?: Reading) {
  const reverse = v.direction === 'reverse';
  const presets = reverse ? cupPresets : mlPresets.map(String);
  get('presets')
    .querySelectorAll('button')
    .forEach((b, i) => {
      const raw = presets[i];
      b.hidden = !raw;
      if (!raw) {
        b.removeAttribute('data-preset');
        b.setAttribute('aria-pressed', 'false');
        return;
      }
      b.textContent = raw;
      b.dataset.preset = raw;
      b.setAttribute(
        'aria-label',
        raw + (reverse ? (raw === '2' ? ' cups' : ' cup') : ' ml'),
      );
      b.setAttribute('aria-pressed', String(answer?.key === raw));
    });
  get('cup-options').hidden = !answer;
  if (answer) {
    get('cup-exact').textContent = answer.exactText;
    get('cup-exact').closest('details')!.hidden =
      answer.main === answer.exactText ||
      answer.detail === 'Exactly ' + answer.exactText;
    get('spoon-result').textContent = answer.spoonText;
    drawCups(answer);
  }
  let custom;
  if (v.basis === 'custom' && v.custom) {
    try {
      const size = cupSize(v);
      if (size.n) custom = size;
    } catch {
      /* The input already shows the validation error. */
    }
  }
  const grid = cupTable(reverse, custom);
  const table = document.querySelector<HTMLTableElement>(
    '.reference-frame table',
  )!;
  const head = table.tHead!.rows[0];
  if (head.cells.length !== grid.headers.length) {
    if (custom) {
      const th = document.createElement('th');
      th.scope = 'col';
      head.append(th);
    } else head.deleteCell(-1);
    table.dataset.columns = String(head.cells.length);
  }
  const title = reverse
    ? 'Cups to ml conversion chart'
    : 'ml to cups conversion chart';
  updateMassChart(
    title,
    grid,
    grid.rows.findIndex((row) => row[0] === answer?.key),
    custom?.full(false),
  );
}
