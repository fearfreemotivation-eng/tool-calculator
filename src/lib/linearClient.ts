import {
  estimate,
  formatFeet,
  formatMetres,
  linearCalculation,
  scales,
  type LinearEstimate,
} from './linear';
import { exact } from './exact';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;

const SVG_NS = 'http://www.w3.org/2000/svg';
function svgEl(tag: string, attrs: Record<string, string | number>) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function setDisclosure(btnId: string, panelId: string, open: boolean, closedLabel: string, openLabel: string) {
  get(btnId).setAttribute('aria-expanded', String(open));
  get(btnId).textContent = open ? openLabel : closedLabel;
  get(panelId).hidden = !open;
}

let prevPrimaryUnit = 'ftin';

export function convertPrimaryLinearUnit(values: Values, nextUnit: string) {
  if (nextUnit === prevPrimaryUnit) return;
  try {
    let metres = exact(0);
    if (prevPrimaryUnit === 'ftin') {
      metres = exact(values.amount || '0')
        .plus(exact(values.inches || '0').over(12))
        .times(scales.ft);
    } else {
      metres = exact(values.amount || '0').times(scales[prevPrimaryUnit] ?? scales.ft);
    }
    if (nextUnit === 'ftin') {
      const totalInches = metres.over(scales.ft).times(12);
      const ft = totalInches.floor() / 12n;
      const remIn = totalInches.minus(ft * 12n);
      values.amount = input('amount').value = String(ft);
      values.inches = input('inches').value = remIn.show(3, false);
    } else {
      values.amount = input('amount').value = metres.over(scales[nextUnit]).show(4, false);
    }
  } catch { /* keep raw input if user is mid-edit */ }
  prevPrimaryUnit = nextUnit;
}

export function bindLinearUI() {
  for (const [btnId, panelId, closed, open] of [
    ['calc-toggle', 'calc-body', 'Show calculation', 'Hide calculation'],
    ['plan-toggle', 'plan-body', 'Show cutting plan', 'Hide cutting plan'],
    ['room-toggle', 'room-body', 'Show room diagram', 'Hide room diagram'],
  ]) {
    get(btnId).onclick = () => {
      const next = get(btnId).getAttribute('aria-expanded') !== 'true';
      setDisclosure(btnId, panelId, next, closed, open);
    };
  }
  get('kerf').addEventListener('input', () => {
    input('amount').dispatchEvent(new Event('input', { bubbles: true }));
  });
}

export function resetLinearUI() {
  prevPrimaryUnit = 'ftin';
  input('kerf').value = '0';
  setDisclosure('calc-toggle', 'calc-body', false, 'Show calculation', 'Hide calculation');
  setDisclosure('plan-toggle', 'plan-body', false, 'Show cutting plan', 'Hide cutting plan');
  setDisclosure('room-toggle', 'room-body', false, 'Show room diagram', 'Hide room diagram');
}

function renderCuttingPlan(e: LinearEstimate, v: Values) {
  const box = get('plan-diagrams');
  box.replaceChildren();
  const note = document.createElement('p');
  note.className = 'text-muted';
  if (e.inputMode === 'room') {
    note.textContent = 'Room mode shows a perimeter-based estimate. Switch to Individual lengths with exact wall segments (without gap rows) to generate a cutting plan.';
    box.append(note);
    return;
  }
  if (v.joints !== 'no') {
    note.textContent = `Joints are allowed, so boards are estimated by total length: ${e.minimum.toLocaleString('en-GB')} ${e.minimum === 1n ? 'board' : 'boards'} of ${formatMetres(e.stock, 3)} (${formatFeet(e.stock, 2)}). Switch to “Use whole pieces only” for individual board cut diagrams.`;
    box.append(note);
    return;
  }
  if (e.warning) {
    note.textContent = e.warning;
    box.append(note);
    return;
  }
  const plan = e.plan;
  if (!plan || plan.totalBoards === 0n) {
    note.textContent = 'Enter a length above zero to generate a cutting plan.';
    box.append(note);
    return;
  }

  note.textContent = `Estimated cutting plan (longest cuts first — not guaranteed optimal). Total: ${plan.totalBoards.toLocaleString('en-GB')} ${plan.totalBoards === 1n ? 'board' : 'boards'} · Purchased: ${formatFeet(plan.totalPurchased, 2)} · Leftover: ${formatFeet(plan.totalLeftover, 2)}${plan.totalKerfLoss.n > 0n ? ' · Saw-cut loss: ' + plan.totalKerfLoss.times(1000).show(2) + ' mm' : ''}.`;
  box.append(note);

  const legend = document.createElement('p');
  legend.className = 'text-meta mt-1';
  legend.textContent = 'Purple = required cut · Grey = remaining material · Yellow = saw-cut loss';
  box.append(legend);

  const shown = plan.patterns.slice(0, 12);
  let boardNum = 1n;
  for (const pat of shown) {
    const card = document.createElement('div');
    card.className = 'board-card';
    const label = document.createElement('p');
    label.className = 'font-semibold';
    const range = pat.count > 1n
      ? `Boards ${boardNum}–${boardNum + pat.count - 1n} (×${pat.count})`
      : `Board ${boardNum}`;
    boardNum += pat.count;
    label.textContent = `${range} · ${pat.cuts.map((c) => formatFeet(c, 2)).join(' + ')} · ${formatFeet(pat.leftover, 2)} remaining`;
    card.append(label);

    const W = 320;
    const H = 30;
    const svg = svgEl('svg', {
      viewBox: `0 0 ${W} ${H}`,
      role: 'img',
      'aria-label': `${range}: ${pat.cuts.map((c) => formatFeet(c, 2)).join(', ')}, ${formatFeet(pat.leftover, 2)} remaining${pat.kerfLoss.n > 0n ? ', ' + pat.kerfLoss.times(1000).show(2) + ' mm kerf' : ''}`,
    });
    svg.append(svgEl('rect', { x: 0, y: 2, width: W, height: H - 4, rx: 4, fill: 'var(--color-line)' }));
    const stockNum = Number(plan.stock.n) / Number(plan.stock.d);
    let x = 0;
    const kerfNum = Number(plan.kerf.n) / Number(plan.kerf.d);
    pat.cuts.forEach((cut, idx) => {
      const cutNum = Number(cut.n) / Number(cut.d);
      const cw = Math.max(2, (cutNum / stockNum) * W);
      svg.append(svgEl('rect', { x, y: 2, width: Math.min(cw, W - x), height: H - 4, rx: idx === 0 ? 4 : 0, fill: 'var(--color-brand)' }));
      x += cw;
      if (kerfNum > 0 && idx < Number(pat.cutCount)) {
        const kw = Math.max(2, (kerfNum / stockNum) * W);
        svg.append(svgEl('rect', { x: Math.min(x, W - kw), y: 2, width: kw, height: H - 4, fill: 'var(--color-marker)' }));
        x += kw;
      }
    });
    card.append(svg);
    box.append(card);
  }
  if (plan.truncated || plan.patterns.length > 12) {
    const more = document.createElement('p');
    more.className = 'text-muted mt-1';
    more.textContent = plan.patterns.length > 12
      ? `Showing 12 of ${plan.patterns.length} board patterns.`
      : 'Summary only for large quantities.';
    box.append(more);
  }
}

function renderRoomDiagram(e: LinearEstimate) {
  const wrap = get('room-svg-wrap');
  wrap.replaceChildren();
  if (!e.roomDims) return;
  const { length, width, doorWidths } = e.roomDims;
  const L = Number(length.n) / Number(length.d);
  const Wd = Number(width.n) / Number(width.d);
  const scale = Math.min(200 / Math.max(L, 0.01), 120 / Math.max(Wd, 0.01));
  const rw = Math.max(80, L * scale);
  const rh = Math.max(60, Wd * scale);
  const ox = (320 - rw) / 2;
  const oy = (180 - rh) / 2;

  const svg = svgEl('svg', {
    viewBox: '0 0 320 180',
    role: 'img',
    'aria-label': `Schematic room ${formatMetres(length, 2)} by ${formatMetres(width, 2)}, perimeter ${formatMetres(e.perimeter!, 2)}, net ${formatMetres(e.net, 2)}`,
  });
  svg.append(
    svgEl('rect', {
      x: ox,
      y: oy,
      width: rw,
      height: rh,
      fill: 'var(--color-surface)',
      stroke: 'var(--color-brand)',
      'stroke-width': 3,
    }),
  );
  // Schematic doorway gap along bottom wall if openings exist
  if (doorWidths.length) {
    const d0 = Number(doorWidths[0].n) / Number(doorWidths[0].d);
    const dw = Math.min(rw * 0.5, Math.max(18, d0 * scale));
    svg.append(
      svgEl('rect', {
        x: ox + (rw - dw) / 2,
        y: oy + rh - 4,
        width: dw,
        height: 8,
        fill: 'var(--color-answer)',
      }),
    );
    const dt = svgEl('text', {
      x: ox + rw / 2,
      y: oy + rh + 18,
      'text-anchor': 'middle',
      fill: 'var(--color-muted)',
      'font-size': 11,
    });
    dt.textContent = `Gap ${formatMetres(e.openings, 2)} (schematic)`;
    svg.append(dt);
  }
  const topT = svgEl('text', { x: ox + rw / 2, y: oy - 8, 'text-anchor': 'middle', fill: 'var(--color-ink)', 'font-size': 12, 'font-weight': 600 });
  topT.textContent = formatMetres(length, 2);
  const leftT = svgEl('text', { x: ox - 8, y: oy + rh / 2 + 4, 'text-anchor': 'end', fill: 'var(--color-ink)', 'font-size': 12, 'font-weight': 600 });
  leftT.textContent = formatMetres(width, 2);
  const midT = svgEl('text', { x: ox + rw / 2, y: oy + rh / 2 + 4, 'text-anchor': 'middle', fill: 'var(--color-brand)', 'font-size': 12, 'font-weight': 700 });
  midT.textContent = `Net ${formatMetres(e.net, 2)}`;
  svg.append(topT, leftT, midT);
  wrap.append(svg);
}

export function renderLinear(v: Values, answer?: Answer) {
  const mode = v.mode === 'room' ? 'room' : 'individual';
  const unit = v.unit || 'ftin';
  const labelMap: Record<string, string> = {
    ftin: 'Feet (ft)',
    m: 'Metres (m)',
    cm: 'Centimetres (cm)',
    mm: 'Millimetres (mm)',
    yd: 'Yards (yd)',
  };
  if (mode === 'individual') {
    get('amount-label').textContent = labelMap[unit] ?? 'Feet (ft)';
    get('inches').closest('label')!.hidden = unit !== 'ftin';
  }
  get('joints-note').hidden = v.joints !== 'no';
  get('room-panel').hidden = mode !== 'room';

  const calcBody = get('calc-body');
  if (!answer) {
    calcBody.replaceChildren();
    get('plan-diagrams').replaceChildren();
    get('room-svg-wrap').replaceChildren();
    return;
  }

  // Build values map with kerf included for calculation & plan
  const e = estimate({ ...v, kerf: input('kerf').value });
  calcBody.replaceChildren();
  for (const sec of linearCalculation(e, v)) {
    const h = document.createElement('p');
    h.className = 'font-semibold mt-2';
    h.textContent = sec.title;
    calcBody.append(h);
    for (const s of sec.steps) {
      const p = document.createElement('p');
      p.textContent = s;
      calcBody.append(p);
    }
  }
  renderCuttingPlan(e, v);
  if (mode === 'room') renderRoomDiagram(e);
  // Highlight matching linear-feet row (15 rows)
  const netFt = e.net.over(scales.ft).full();
  document.querySelectorAll<HTMLTableRowElement>('table[aria-labelledby="caption-0"] tbody tr').forEach((row) => {
    if (row.cells[0].textContent === netFt) row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  });
}

export function readLinearDynamicRows(root: HTMLFieldSetElement, values: Values) {
  for (const key of Object.keys(values)) {
    if (/^(run|opening)\d/.test(key)) delete values[key];
  }
  for (const row of root.querySelectorAll<HTMLElement>('#pieces .piece')) {
    const key = row.dataset.key!;
    const lenEl = row.querySelector<HTMLInputElement>('[data-key=""]')!;
    const inEl = row.querySelector<HTMLInputElement>('[data-key="In"]')!;
    const unitEl = row.querySelector<HTMLSelectElement>('[data-key="Unit"]')!;
    const qtyEl = row.querySelector<HTMLInputElement>('[data-key="Qty"]')!;
    const lenEmpty = !lenEl.value.trim();
    const inBlank = unitEl.value !== 'ftin' || !inEl.value.trim() || inEl.value.trim() === '0';
    const qtyDefault = qtyEl.value.trim() === '1' || !qtyEl.value.trim();
    // Ignore completely blank optional rows (fixes immediate error when adding blank opening).
    if (lenEmpty && inBlank && qtyDefault) continue;
    values[key] = lenEl.value;
    values[key + 'In'] = inEl.value;
    values[key + 'Unit'] = unitEl.value;
    values[key + 'Qty'] = qtyEl.value;
  }
  values.kerf = (document.getElementById('kerf') as HTMLInputElement | null)?.value ?? '0';
}
