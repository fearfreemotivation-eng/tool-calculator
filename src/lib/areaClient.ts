import { display, formulas, materialCost, shapeTable, working, type AreaResult } from './area';
import { spaced } from './display';

const get = (id: string) => document.getElementById(id)!;
const field = (id: string) => get(id) as HTMLInputElement;

function diagram(r: AreaResult) {
  const [a, b] = r.dimensions;
  const circle = r.mode === 'circle';
  const triangle = r.mode === 'triangle';
  const ratio = circle ? 1 : a.inches / b.inches;
  const w = Math.max(54, Math.min(236, 136 * ratio));
  const h = Math.max(44, Math.min(136, 236 / ratio));
  const left = 170 - w / 2;
  const base = 96 + h / 2;
  const top = base - h;
  const horizontal = triangle ? 'Base' : 'Length';
  const vertical = triangle ? 'Height' : 'Width';
  const setPath = (id: string, d: string) => get(id).setAttribute('d', d);
  get('centre').setAttribute('visibility', circle ? 'visible' : 'hidden');
  setPath('altitude', triangle ? `M170 ${top}V${base}` : '');
  const label = (value: number, unit: string) => display(value, 10) + ' ' + unit;
  const first = label(a.value, a.unit);
  if (circle) {
    setPath('outline', 'M80 105a80 80 0 1 0 160 0a80 80 0 1 0 -160 0');
    setPath('dimensions', 'M80 105H240 M160 105V25');
    get('horizontal').setAttribute('y', '128');
    get('vertical').setAttribute('transform', 'translate(181 66) rotate(-90)');
    get('legend').textContent = spaced('One circle · Diameter ' + first + ' · Radius ' + label(a.value / 2, a.unit));
  } else {
    setPath('outline', triangle
      ? `M${left} ${base}h${w}L170 ${top}Z`
      : `M${left} ${top}h${w}v${h}h-${w}Z`);
    const along = `M${left} ${base + 8}v12m0 -6h${w}m0 -6v12`;
    const side = `M${left - 20} ${top}h12m-6 0v${h}m-6 0h12`;
    setPath('dimensions', along + side + (triangle ? `M170 ${base - 9}h9v9` : ''));
    get('horizontal').setAttribute('y', String(base + 37));
    get('vertical').setAttribute('transform', `translate(${left - 24} 96) rotate(-90)`);
    const shape = triangle ? 'One possible triangle' : 'One rectangle';
    const scale = w === 54 || h === 44 ? ' · Not to scale' : '';
    get('legend').textContent = spaced(shape + ' · ' + horizontal + ' ' + first + ' · ' +
      (triangle ? 'Perpendicular height' : vertical) + ' ' + label(b.value, b.unit) + scale);
  }
  get('horizontal').textContent = circle ? 'Diameter' : horizontal;
  get('vertical').textContent = circle ? 'Radius' : vertical;
}

function chart(mode: string, key?: string) {
  const table = document.querySelector<HTMLTableElement>('#area-table')!;
  if (table.dataset.shape !== mode) {
    table.dataset.shape = mode;
    const title = mode[0].toUpperCase() + mode.slice(1) + ' area chart';
    get('caption-0').textContent = title;
    get('chart-link').textContent = title + ' ↓';
    const { headers, rows } = shapeTable(mode);
    headers.forEach((label, i) => table.tHead!.rows[0].cells[i].textContent = label);
    rows.forEach((values, i) => values.forEach((value, j) =>
      table.tBodies[0].rows[i].cells[j].textContent = value));
  }
  for (const row of table.tBodies[0].rows) {
    if (key === row.cells[0].textContent) row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  }
}

export function updateCost(result?: AreaResult, changedBasis = false) {
  const price = field('price');
  const basis = field('basis').value;
  if (changedBasis) price.value = '';
  get('price-label').textContent = 'Price (£ per ' + basis + ')';
  const help = get('price-help');
  price.removeAttribute('aria-invalid');
  get('estimate').hidden = true;
  get('cost-result').textContent = '';
  help.textContent = 'Enter your price per ' + basis + '.';
  if (!result) {
    help.textContent = 'Enter valid measurements and a quantity to estimate the cost.';
    return;
  }
  try {
    const cost = materialCost(result, price.value, basis);
    if (!cost) return;
    help.textContent = '';
    get('estimate').hidden = false;
    get('cost-result').textContent = cost.calculation;
  } catch (error) {
    price.setAttribute('aria-invalid', 'true');
    help.textContent = (error as Error).message;
  }
}

export function renderArea(mode: string, r?: AreaResult) {
  chart(mode, r?.key);
  updateCost(r);
  get('secondary').hidden = !r?.secondary;
  get('secondary').textContent = spaced(r?.secondary ?? '');
  get('area-units').hidden = !r;
  get('metres').textContent = spaced(r?.more ?? '');
  get('working').hidden = get('preview').hidden = !r;
  get('steps').replaceChildren();
  get('formula').textContent = r ? formulas[mode] : '';
  if (!r) {
    get('legend').textContent = get('horizontal').textContent = get('vertical').textContent = '';
    return;
  }
  diagram(r);
  for (const [label, arithmetic] of working(r)) {
    const item = document.createElement('li');
    const numbers = document.createElement('strong');
    numbers.textContent = spaced(arithmetic);
    item.append(label, numbers);
    get('steps').append(item);
  }
}

export function resetArea() {
  field('price').value = '';
  field('basis').value = 'ft²';
  for (const panel of document.querySelectorAll<HTMLDetailsElement>('#calculator details'))
    panel.open = false;
}
