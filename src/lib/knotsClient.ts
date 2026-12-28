import {
  knotsCalculation,
  knotsChart,
  knotsForwardPresets,
  knotsReversePresets,
  knotsToMphExact,
  mile,
  nautical,
  travelDistance,
} from './knots';
import { exact } from './exact';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;
const select = (id: string) => get(id) as HTMLSelectElement;

const SVG_NS = 'http://www.w3.org/2000/svg';
function svgEl(tag: string, attrs: Record<string, string | number>) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

let lastValues: Values = { direction: 'forward', amount: '50', places: '2' };

function setDisclosure(btnId: string, panelId: string, open: boolean, closed: string, openLabel: string) {
  get(btnId).setAttribute('aria-expanded', String(open));
  get(btnId).textContent = open ? openLabel : closed;
  get(panelId).hidden = !open;
}

function niceScaleMax(mph: number) {
  if (mph <= 40) return 40;
  if (mph <= 80) return 80;
  if (mph <= 120) return 120;
  if (mph <= 200) return 200;
  const pow = 10 ** Math.floor(Math.log10(mph));
  return Math.ceil((mph * 1.15) / pow) * pow;
}

function renderSpeedometer(v: Values, hasAnswer: boolean) {
  const wrap = get('speedo-wrap');
  const caption = get('speedo-caption');
  wrap.replaceChildren();
  if (!hasAnswer) {
    caption.textContent = '';
    return;
  }
  const reverse = v.direction === 'reverse';
  const raw = exact(v.amount);
  const mphExact = reverse ? raw : knotsToMphExact(raw);
  const knExact = reverse ? raw.times(mile).over(nautical) : raw;
  const mph = Number(mphExact.n) / Number(mphExact.d);
  const maxMph = niceScaleMax(mph);
  const cx = 160;
  const cy = 150;
  const rOuter = 116;
  const rInner = 82;

  const angleForMph = (val: number) => Math.PI - (Math.min(Math.max(val, 0), maxMph) / maxMph) * Math.PI;
  const pt = (r: number, rad: number) => [cx + r * Math.cos(rad), cy - r * Math.sin(rad)];

  const svg = svgEl('svg', {
    viewBox: '0 0 320 176',
    role: 'img',
    'aria-label': `Speedometer comparing ${knExact.show(2)} knots on the inner scale with ${mphExact.show(2)} mph on the outer scale`,
  });

  // Outer (mph) arc & inner (knots) arc
  svg.append(
    svgEl('path', {
      d: `M ${cx - rOuter} ${cy} A ${rOuter} ${rOuter} 0 0 1 ${cx + rOuter} ${cy}`,
      fill: 'none',
      stroke: 'var(--color-line)',
      'stroke-width': 8,
      'stroke-linecap': 'round',
    }),
    svgEl('path', {
      d: `M ${cx - rInner} ${cy} A ${rInner} ${rInner} 0 0 1 ${cx + rInner} ${cy}`,
      fill: 'none',
      stroke: 'var(--color-control)',
      'stroke-width': 2,
      opacity: 0.65,
    }),
  );

  // Progress highlight along outer arc
  const needleRad = angleForMph(mph);
  const [px, py] = pt(rOuter, needleRad);
  if (mph > 0) {
    svg.append(
      svgEl('path', {
        d: `M ${cx - rOuter} ${cy} A ${rOuter} ${rOuter} 0 0 1 ${px.toFixed(1)} ${py.toFixed(1)}`,
        fill: 'none',
        stroke: 'var(--color-brand)',
        'stroke-width': 8,
        'stroke-linecap': 'round',
      }),
    );
  }

  // Outer MPH ticks (5 even intervals = 0..maxMph)
  const mphStep = maxMph / 4;
  for (let i = 0; i <= 4; i++) {
    const val = i * mphStep;
    const rad = angleForMph(val);
    const [x1, y1] = pt(rOuter - 8, rad);
    const [x2, y2] = pt(rOuter + 6, rad);
    const [lx, ly] = pt(rOuter + 20, rad);
    svg.append(svgEl('line', { x1, y1, x2, y2, stroke: 'var(--color-ink)', 'stroke-width': 2 }));
    const lbl = svgEl('text', {
      x: lx,
      y: ly + 4,
      'text-anchor': 'middle',
      fill: 'var(--color-ink)',
      stroke: 'none',
      'font-size': 11,
      'font-weight': 600,
    });
    lbl.textContent = String(Math.round(val));
    svg.append(lbl);
  }

  // Inner knots ticks at true physical positions (knots -> equivalent mph angle!)
  const maxKn = maxMph * (Number(mile) / Number(nautical));
  const knStep = maxKn <= 40 ? 10 : maxKn <= 80 ? 20 : maxKn <= 150 ? 25 : Math.ceil(maxKn / 4 / 10) * 10;
  for (let kVal = 0; kVal <= Math.floor(maxKn / knStep) * knStep; kVal += knStep) {
    const eqMph = kVal * (Number(nautical) / Number(mile));
    const rad = angleForMph(eqMph);
    const [x1, y1] = pt(rInner - 6, rad);
    const [x2, y2] = pt(rInner + 4, rad);
    const [lx, ly] = pt(rInner - 18, rad);
    svg.append(svgEl('line', { x1, y1, x2, y2, stroke: 'var(--color-muted)', 'stroke-width': 1.5 }));
    const lbl = svgEl('text', {
      x: lx,
      y: ly + 4,
      'text-anchor': 'middle',
      fill: 'var(--color-muted)',
      stroke: 'none',
      'font-size': 10,
    });
    lbl.textContent = String(kVal);
    svg.append(lbl);
  }

  // Draw needle directly with exact polar coordinates so it always centres at (cx, cy).
  const [nx, ny] = pt(rOuter - 14, needleRad);
  svg.append(
    svgEl('line', {
      x1: cx,
      y1: cy,
      x2: nx.toFixed(2),
      y2: ny.toFixed(2),
      stroke: 'var(--color-brand)',
      'stroke-width': 3.5,
      'stroke-linecap': 'round',
      class: 'needle',
    }),
  );
  svg.append(svgEl('circle', { cx, cy, r: 7, fill: 'var(--color-brand)', stroke: 'var(--color-surface)', 'stroke-width': 2 }));

  const legendOut = svgEl('text', { x: 8, y: 170, fill: 'var(--color-ink)', stroke: 'none', 'font-size': 10, 'font-weight': 600 });
  legendOut.textContent = 'Outer: mph';
  const legendIn = svgEl('text', { x: 312, y: 170, 'text-anchor': 'end', fill: 'var(--color-muted)', stroke: 'none', 'font-size': 10 });
  legendIn.textContent = 'Inner: knots';
  svg.append(legendOut, legendIn);

  wrap.append(svg);
  caption.textContent = `${knExact.show(2)} knots = ${mphExact.show(2)} mph (aligned on the same physical speed scale)`;
}

function updateDistance(v: Values, hasAnswer: boolean) {
  const err = get('dist-error');
  const out = get('dist-output');
  const custom = get('dist-custom');
  const presetVal = select('dist-preset').value;
  custom.hidden = presetVal !== 'custom';
  err.hidden = true;
  err.textContent = '';
  input('dist-hours').removeAttribute('aria-invalid');
  input('dist-mins').removeAttribute('aria-invalid');

  if (!hasAnswer) {
    out.hidden = true;
    return;
  }
  try {
    let mins: number;
    if (presetVal === 'custom') {
      const hRaw = input('dist-hours').value.trim();
      const mRaw = input('dist-mins').value.trim();
      if (!hRaw && !mRaw) throw Error('Enter hours or minutes of zero or more.');
      const h = hRaw ? Number(hRaw) : 0;
      const m = mRaw ? Number(mRaw) : 0;
      if (!Number.isFinite(h) || h < 0 || !Number.isFinite(m) || m < 0)
        throw Error('Duration must be zero or more.');
      mins = h * 60 + m;
    } else {
      mins = Number(presetVal);
    }
    const d = travelDistance(v, mins);
    out.hidden = false;
    get('dist-miles').textContent = d.milesText;
    get('dist-nm').textContent = d.nmText;
    get('dist-km').textContent = d.kmText;
  } catch (e) {
    out.hidden = true;
    input('dist-hours').setAttribute('aria-invalid', 'true');
    err.textContent = (e as Error).message;
    err.hidden = false;
  }
}

export function bindKnotsUI() {
  for (const [btnId, panelId, closed, open] of [
    ['speedo-toggle', 'speedo-body', 'Show speedometer', 'Hide speedometer'],
    ['dist-toggle', 'dist-body', 'How far would you travel?', 'Hide travel distance'],
    ['calc-toggle', 'calc-body', 'Show calculation', 'Hide calculation'],
  ]) {
    get(btnId).onclick = () => {
      const next = get(btnId).getAttribute('aria-expanded') !== 'true';
      setDisclosure(btnId, panelId, next, closed, open);
    };
  }
  select('dist-preset').addEventListener('change', () => updateDistance(lastValues, !get('result').textContent ? false : true));
  for (const id of ['dist-hours', 'dist-mins']) {
    get(id).addEventListener('input', () => updateDistance(lastValues, !!get('result').textContent));
  }
}

export function resetKnotsUI() {
  setDisclosure('speedo-toggle', 'speedo-body', false, 'Show speedometer', 'Hide speedometer');
  setDisclosure('dist-toggle', 'dist-body', false, 'How far would you travel?', 'Hide travel distance');
  setDisclosure('calc-toggle', 'calc-body', false, 'Show calculation', 'Hide calculation');
  select('dist-preset').value = '60';
  input('dist-hours').value = '1';
  input('dist-mins').value = '0';
  get('dist-custom').hidden = true;
}

export function renderKnots(v: Values, answer?: Answer) {
  lastValues = { ...v };
  const reverse = v.direction === 'reverse';

  // Keep presets visible & direction-specific!
  const presetBox = get('presets');
  presetBox.hidden = false;
  const list = reverse ? knotsReversePresets : knotsForwardPresets;
  const unit = reverse ? 'mph' : 'kn';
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

  // Calculation disclosure
  if (answer) {
    const c = knotsCalculation(v);
    get('calc-heading').textContent = c.heading;
    get('calc-note').textContent = c.note;
    get('calc-inst').textContent = c.instruction;
    get('calc-eq').textContent = c.equation;
    get('calc-res').textContent = c.result;
  } else {
    for (const id of ['calc-heading', 'calc-note', 'calc-inst', 'calc-eq', 'calc-res'])
      get(id).textContent = '';
  }

  renderSpeedometer(v, !!answer);
  updateDistance(v, !!answer);

  // Dynamic 15-row conversion chart
  const chart = knotsChart(reverse);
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
  const activeKey = answer ? exact(v.amount).full() : '';
  for (const row of table.tBodies[0].rows) {
    if (activeKey && row.cells[0].textContent === activeKey)
      row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  }
}
