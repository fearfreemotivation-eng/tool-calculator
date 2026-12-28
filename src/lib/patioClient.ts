import { fmtSmall, patioCalculationSteps, patioChart, patioMarkers, slope } from './patio';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;
const select = (id: string) => get(id) as HTMLSelectElement;

let lastValues: Values = { units: 'metric', mode: 'ratio', run: '3', high: '', amount: '60', direction: 'forward' };
let prevImperial = false;
let hasAnswer = true;

function setDisclosure(btnId: string, panelId: string, open: boolean, closed: string, openLabel: string) {
  get(btnId).setAttribute('aria-expanded', String(open));
  get(btnId).textContent = open ? openLabel : closed;
  get(panelId).hidden = !open;
}

function updateSpacingOptions(imperial: boolean) {
  if (imperial === prevImperial) return;
  prevImperial = imperial;
  const sel = select('pt-spacing-sel');
  const opts = imperial
    ? [['1', '1 ft'], ['2', '2 ft'], ['4', '4 ft'], ['custom', 'Custom']]
    : [['0.5', '0.5 m'], ['1', '1 m'], ['2', '2 m'], ['custom', 'Custom']];
  sel.replaceChildren(...opts.map(([val, text]) => new Option(text, val, val === (imperial ? '2' : '1'), val === (imperial ? '2' : '1'))));
}

function updateMarkers() {
  const err = get('pt-mark-error');
  const frame = get('pt-mark-frame');
  const sel = select('pt-spacing-sel');
  const wrap = get('pt-spacing-wrap');
  wrap.hidden = sel.value !== 'custom';
  err.hidden = true;
  err.textContent = '';
  input('pt-spacing-custom').removeAttribute('aria-invalid');

  if (!hasAnswer) {
    frame.hidden = true;
    return;
  }
  const spacingRaw = sel.value === 'custom' ? input('pt-spacing-custom').value : sel.value;
  try {
    const m = patioMarkers(lastValues, spacingRaw);
    frame.hidden = false;
    const headRow = get('pt-mark-head');
    headRow.replaceChildren();
    for (const h of m.hasLevel ? ['Distance', 'Required drop', 'Level'] : ['Distance', 'Required drop']) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = h;
      headRow.append(th);
    }
    const table = get('pt-mark-table') as HTMLTableElement;
    table.dataset.columns = m.hasLevel ? '3' : '2';
    const body = table.tBodies[0];
    body.replaceChildren();
    for (const r of m.rows) {
      const tr = body.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = r.distLabel;
      const td1 = document.createElement('td');
      td1.textContent = r.dropLabel;
      tr.append(th, td1);
      if (r.levelLabel !== null) {
        const td2 = document.createElement('td');
        td2.textContent = r.levelLabel;
        tr.append(td2);
      }
    }
  } catch (e) {
    frame.hidden = true;
    input('pt-spacing-custom').setAttribute('aria-invalid', 'true');
    err.textContent = (e as Error).message;
    err.hidden = false;
  }
}

function drawDiagram(v: Values) {
  const { drop, run, scale, high, low } = slope(v);
  const unit = scale === 1 ? ' mm' : ' in';
  const down = drop >= 0;
  const a = drop === 0 ? 40 : 18;
  const b = drop === 0 ? 40 : 62;
  const upper = (drop ? 'High ' : 'Level ') + fmtSmall(high ?? 0, 2) + unit;
  const lower = (drop ? 'Low ' : 'Level ') + fmtSmall(low ?? -Math.abs(drop) / scale, 2) + unit;
  get('left-edge').textContent = down ? upper : lower;
  get('right-edge').textContent = down ? lower : upper;
  get('fall-line').setAttribute('d', down ? `M16 ${a}L268 ${b}` : `M16 ${b}L268 ${a}`);
  get('fall-arrow').setAttribute('d', !drop ? '' : down ? 'M86 16L200 36' : 'M200 16L86 36');
  const dropDim = get('drop-dim');
  const dropLbl = get('drop-label');
  if (!drop) {
    dropDim.setAttribute('y1', '40');
    dropDim.setAttribute('y2', '40');
    dropLbl.textContent = 'Level';
  } else {
    dropDim.setAttribute('y1', '18');
    dropDim.setAttribute('y2', '62');
    dropLbl.textContent = fmtSmall(Math.abs(drop) / scale, 1) + unit;
  }
  get('horizontal').textContent =
    `Horizontal run ${fmtSmall(run / (scale === 1 ? 1000 : 304.8), 3)}${scale === 1 ? ' m' : ' ft'}${high === null ? ' · Relative levels' : ''}`;
}

export function bindPatioUI() {
  get('pt-more-toggle').onclick = () => {
    const next = get('pt-more-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('pt-more-toggle', 'pt-more-body', next, 'More details ↓', 'Hide details ↑');
  };
  get('pt-calc-toggle').onclick = () => {
    const next = get('pt-calc-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('pt-calc-toggle', 'pt-calc-body', next, 'Show calculation ↓', 'Hide calculation ↑');
  };
  get('pt-mark-toggle').onclick = () => {
    const next = get('pt-mark-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('pt-mark-toggle', 'pt-mark-body', next, 'Patio level markers', 'Hide level markers');
    updateMarkers();
  };
  select('pt-spacing-sel').addEventListener('change', updateMarkers);
  input('pt-spacing-custom').addEventListener('input', updateMarkers);
}

export function resetPatioUI() {
  setDisclosure('pt-more-toggle', 'pt-more-body', false, 'More details ↓', 'Hide details ↑');
  setDisclosure('pt-calc-toggle', 'pt-calc-body', false, 'Show calculation ↓', 'Hide calculation ↑');
  setDisclosure('pt-mark-toggle', 'pt-mark-body', false, 'Patio level markers', 'Hide level markers');
  prevImperial = true;
  updateSpacingOptions(false);
  input('pt-spacing-custom').value = '1';
}

export function renderPatio(v: Values, answer?: Answer) {
  lastValues = { ...v };
  hasAnswer = !!answer;
  const reverse = v.direction === 'reverse';
  const imperial = v.units === 'imperial';
  const unitDrop = imperial ? 'in' : 'mm';
  const unitRun = imperial ? 'ft' : 'm';

  get('run-label').textContent = `Patio length (${unitRun})`;
  get('high-label').textContent = `High edge height (${unitDrop}, optional)`;
  get('amount-label').textContent = reverse
    ? `Measured drop (${unitDrop})`
    : v.mode === 'percent'
      ? 'Gradient (%)'
      : v.mode === 'rate'
        ? 'Fall (mm per metre)'
        : 'Fall ratio (1 in…)';
  get('pt-ans-label').textContent = reverse ? 'Calculated gradient' : 'Total drop';
  get('negative').hidden = !reverse && v.mode === 'ratio';
  get('fall-figure').hidden = !answer;

  // Show ratio presets only in forward 1-in-N mode
  const presetBox = get('presets');
  presetBox.hidden = reverse || v.mode !== 'ratio';
  presetBox.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(!!answer && Number(v.amount) === Number(btn.dataset.preset)));
  });

  updateSpacingOptions(imperial);

  const summary = get('pt-summary');
  const calcSteps = get('pt-calc-steps');
  if (!answer) {
    summary.hidden = true;
    calcSteps.replaceChildren();
    get('pt-calc-intro').textContent = '';
    get('pt-calc-conclusion').textContent = '';
    updateMarkers();
    return;
  }

  const p = slope(v);
  drawDiagram(v);
  summary.hidden = false;
  get('pt-lbl-rate').textContent = imperial ? 'Fall per foot' : 'Fall per metre';
  get('pt-val-rate').textContent = imperial
    ? `${fmtSmall((p.grade * 12) / 100, 2)} in`
    : `${fmtSmall(p.grade * 10, 2)} mm`;
  get('pt-val-grade').textContent = p.drop ? `${fmtSmall(p.grade, 2)}%` : '0%';
  get('pt-val-ratio').textContent = p.drop ? `1 in ${fmtSmall(Math.abs(p.n), 2)}` : 'Level';
  get('pt-row-high').hidden = p.high === null;
  get('pt-row-low').hidden = p.low === null;
  if (p.high !== null && p.low !== null) {
    get('pt-val-high').textContent = `${fmtSmall(p.high, 2)} ${unitDrop}`;
    get('pt-val-low').textContent = `${fmtSmall(p.low, 2)} ${unitDrop}`;
  }
  get('pt-val-angle').textContent = `${fmtSmall(p.angle, 3)}°`;
  get('pt-val-mm').textContent = `${fmtSmall(p.drop, 4)} mm`;
  get('pt-val-run-mm').textContent = `${fmtSmall(p.run, 2)} mm`;

  // Calculation disclosure
  const calc = patioCalculationSteps(v);
  get('pt-calc-intro').textContent = calc.intro;
  calcSteps.replaceChildren();
  for (const s of calc.steps) {
    const t = document.createElement('p');
    t.className = 'font-semibold mt-2';
    t.textContent = s.title;
    const eq = document.createElement('p');
    eq.textContent = s.eq;
    calcSteps.append(t, eq);
  }
  get('pt-calc-conclusion').textContent = calc.conclusion;

  updateMarkers();

  // Dynamic reference chart
  const chart = patioChart(v);
  get('caption-0').textContent = chart.title;
  get('chart-link').textContent = chart.linkLabel;
  const chartCap = document.getElementById('pt-chart-caption');
  if (chartCap) chartCap.textContent = chart.caption;
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
  table.dataset.columns = String(chart.headers.length);
  table.dataset.activeCol = String(chart.activeCol);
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
  const activeKey = !reverse
    ? fmtSmall(p.run / (imperial ? 304.8 : 1000), 2)
    : fmtSmall(p.drop / p.scale, 2);
  for (const row of chart.rows) {
    const tr = body.insertRow();
    row.forEach((cell, j) => {
      const el = document.createElement(j === 0 ? 'th' : 'td');
      if (j === 0) (el as HTMLTableCellElement).scope = 'row';
      el.textContent = cell;
      tr.append(el);
    });
    if (row[0] === activeKey) tr.setAttribute('aria-current', 'true');
  }
}
