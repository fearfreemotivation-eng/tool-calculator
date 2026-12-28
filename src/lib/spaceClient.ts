import type { Exact } from './exact';
import {
  metres,
  surface,
  areaChart,
  examples,
  dimensions,
  factors,
  ft2,
  estimate,
  totalArea,
} from './space';
import { yard } from './unitMath';
type UI = {
  result: (main?: string, detail?: string, error?: string) => void;
  lines: (id: string, values: string[], selected?: number) => void;
  showChart: (grid: ReturnType<typeof areaChart>, row: number) => void;
};
const get = (id: string) => document.getElementById(id)!;
const field = (node: Element, s: string) =>
  node.querySelector<HTMLInputElement>(s)!;
const list = (node: Element, s: string) =>
  Array.from(node.querySelectorAll<HTMLElement>(s));
const shapeOf = (row: Element) => +field(row, '.shape').value;
const radiusOf = (row: Element) =>
  shapeOf(row) === 2 && field(row, '.method').value === 'Radius';
const unitOf = (d: Element) => field(d, '.unit').value;
const areaText = (n: Exact) => n.show(6) + ' m²';
const source = new WeakMap<Element, Exact>();
function dimension(d: Element, unit = unitOf(d)) {
  return (
    source.get(d) ??
    metres(field(d, '.value').value, unit, field(d, '.inches').value)
  );
}
function changeUnit(d: HTMLElement) {
  const raw = field(d, '.value'),
    inches = field(d, '.inches'),
    unit = unitOf(d);
  if (raw.value || (d.dataset.unit === 'compound' && inches.value)) {
    try {
      const value = dimension(d, d.dataset.unit ?? 'm');
      source.set(d, value);
      const n = value.over(factors[unit]);
      raw.value = unit === 'compound' ? String(n.floor()) : n.show(8, false);
      inches.value =
        unit === 'compound' ? n.minus(n.floor()).times(12).show(8, false) : '';
    } catch {
      source.delete(d);
    }
  }
  d.dataset.unit = unit;
  field(d, '.inch').hidden = unit !== 'compound';
}
function diagram(
  shape: number,
  a: Exact,
  b: Exact,
  radius: boolean,
  area: Exact,
) {
  const svg = get('picture');
  const ratio = Number(a.over(b.n ? b : 1).show(8, false));
  const w = Math.max(45, Math.min(222, 130 * ratio)),
    h = Math.max(35, Math.min(130, 222 / ratio));
  let drawing = '';
  const x = (320 - w) / 2,
    y = (190 - h) / 2;
  if (shape === 2) {
    drawing =
      '<circle cx="160" cy="95" r="68"/><path d="M' +
      (radius ? 160 : 92) +
      ' 95H228"/><circle cx="160" cy="95" r="2"/>';
  } else if (shape === 3) {
    drawing =
      '<path d="M45 160L125 30L275 160Z"/><path fill="none" stroke-dasharray="5 3" d="M125 30V160"/><path d="M125 148h12v12" fill="none"/>';
  } else {
    drawing =
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '"/>';
    if (
      !shape &&
      field(document.body, '#grid').checked &&
      a.n &&
      b.n &&
      a.floor() <= 24n &&
      b.floor() <= 24n
    ) {
      const vertical = Number(a.show(10, false)),
        horizontal = Number(b.show(10, false));
      for (let i = 1; i < vertical; i++)
        drawing +=
          '<path stroke-width="1" d="M' +
          (x + (w * i) / vertical) +
          ' ' +
          y +
          'v' +
          h +
          '"/>';
      for (let j = 1; j < horizontal; j++)
        drawing +=
          '<path stroke-width="1" d="M' +
          x +
          ' ' +
          (y + (h * j) / horizontal) +
          'h' +
          w +
          '"/>';
    }
  }
  const caption = (
    shape === 2 ? [radius ? 'Radius' : 'Diameter'] : dimensions[shape]
  )
    .map((label, i) => label + ' ' + (i ? b : a).show(6) + ' m')
    .join(' · ');
  svg.innerHTML =
    '<g stroke="currentColor" stroke-width="2" fill="var(--color-answer)">' +
    drawing +
    '</g>';
  const labels =
    shape === 2 ? [radius ? 'Radius' : 'Diameter'] : dimensions[shape];
  for (const [i, label] of labels.entries()) {
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('x', '160');
    t.setAttribute('y', i ? '18' : '185');
    t.setAttribute('fill', 'var(--color-ink)');
    const length = (i ? b : a).show(4);
    t.textContent = length.length > 12 ? label : label + ' · ' + length + ' m';
    svg.append(t);
  }
  get('picture-caption').textContent =
    caption + ' · ' + areaText(area) + ' per shape. Not to scale.';
}
export function setupSpace({ result, lines, showChart }: UI) {
  const root = get('calculator'),
    areas = get('areas');
  const template = areas.firstElementChild!.cloneNode(true) as HTMLElement;
  const rows = () => list(areas, '.space-row');
  const value = (id: string) => field(root, '#' + id).value;
  let count = 1;
  function render() {
    const all = rows(),
      first = all[0],
      shape = shapeOf(first),
      radius = radiusOf(first);
    const grid = areaChart(shape, radius);
    let match = -1;
    get('presets').hidden = !!shape;
    get('grid-toggle').hidden = !!shape;
    get('custom-label').hidden = value('waste') !== 'custom';
    get('picture').replaceChildren();
    get('picture-caption').textContent = '';
    let issue = '';
    const items: { area: Exact; minus: boolean }[] = [],
      steps = ['How we calculated your area'];
    for (const [j, row] of all.entries()) {
      const s = shapeOf(row),
        r = radiusOf(row),
        dims = list(row, '.dimension'),
        pair = s === 0 || s === 3;
      const minus = row.dataset.minus === 'true';
      const room = field(row, '.room-name');
      const name = room.value.trim() || room.placeholder;
      const label = field(row, 'legend');
      label.textContent = (minus ? 'Subtract · ' : '') + room.placeholder;
      label.hidden =
        field(row, '.room').hidden =
        field(row, '.row-footer').hidden =
          all.length === 1;
      field(row, '.remove').setAttribute('aria-label', 'Remove ' + name);
      field(row, '.remove').disabled =
        !j && !all.slice(1).some((o) => o.dataset.minus !== 'true');
      field(row, '.circle').hidden = s !== 2;
      dims[1].hidden = !pair;
      const relevant = dims.slice(0, pair ? 2 : 1);
      relevant.forEach((d, k) => {
        const text = r ? 'Radius' : dimensions[s][k];
        field(d, '.measure').textContent = text;
        field(d, '.sr-only').textContent = text + ' ';
      });
      field(row, '.area-value').textContent = '';
      if (
        j &&
        relevant.every(
          (d) =>
            !field(d, '.value').value &&
            (!field(d, '.inches').value || unitOf(d) !== 'compound'),
        )
      )
        continue;
      try {
        const a = dimension(dims[0]),
          b = pair ? dimension(dims[1]) : a;
        const q = field(row, '.quantity').value || '1';
        if (!/^[1-9]\d*$/.test(q))
          throw Error('Use a positive whole quantity.');
        const single = surface(s, a, b, r),
          area = single.times(q);
        items.push({ area, minus });
        field(row, '.area-value').textContent = areaText(area);
        if (!j) {
          diagram(s, a, b, r, single);
          match = grid.inputs.findIndex(
            ([u, v]) => !a.minus(u).n && (!pair || !b.minus(v).n),
          );
        }
        const x = a.show(8),
          y = b.show(8);
        if (all.length > 1) steps.push((minus ? 'Subtract ' : '') + name);
        steps.push(
          'Step 1 — Measure the ' +
            (r ? 'radius' : dimensions[s].join(' and ').toLowerCase()),
        );
        if (!s)
          steps.push(
            'Your space is ' + x + ' metres long and ' + y + ' metres wide.',
          );
        relevant.forEach((d, k) => {
          const unit = unitOf(d);
          if (unit !== 'm')
            steps.push(
              (field(d, '.value').value || '0') +
                ' ' +
                (unit === 'compound'
                  ? 'ft ' + (field(d, '.inches').value || '0') + ' in'
                  : unit) +
                ' ≈ ' +
                (k ? y : x) +
                ' m',
            );
        });
        steps.push(
          s === 2
            ? 'Step 2 — Multiply π by the radius squared'
            : s === 3
              ? 'Step 2 — Multiply the base and height, then halve the result'
              : 'Step 2 — Multiply the measurements',
        );
        if (s === 2 && !r)
          steps.push('Radius = ' + x + ' ÷ 2 = ' + a.over(2).show(8) + ' m');
        steps.push(
          (s === 2
            ? 'π × ' + (r ? a : a.over(2)).show(8) + '² ≈ '
            : x + ' × ' + y + (s === 3 ? ' ÷ 2' : '') + ' = ') +
            areaText(single),
        );
        if (q !== '1')
          steps.push(areaText(single) + ' × ' + q + ' = ' + areaText(area));
      } catch (e) {
        issue ||=
          name +
          ': ' +
          ((e as Error).message.includes('quantity')
            ? 'Use a positive whole quantity.'
            : 'Enter all required dimensions as non-negative measurements.');
      }
    }
    showChart(grid, match);
    list(root, '[data-preset]').forEach((b, i) =>
      b.setAttribute(
        'aria-pressed',
        String(
          !shape &&
            match >= 0 &&
            grid.inputs[match].join() === examples[i].join(),
        ),
      ),
    );
    lines('cost-results', []);
    try {
      if (issue) throw Error(issue);
      if (all.length > 1)
        get('picture-caption').textContent =
          (field(first, '.room-name').value ||
            field(first, '.room-name').placeholder) +
          ' · ' +
          get('picture-caption').textContent;
      const net = totalArea(items);
      if (items.length > 1)
        steps.push(
          items
            .map(
              ({ area, minus }, i) =>
                (i ? (minus ? ' − ' : ' + ') : '') + area.show(6),
            )
            .join('') +
            ' = ' +
            areaText(net),
        );
      steps.push('Your total area is ' + net.show(6) + ' square metres.');
      const extra =
        value('waste') === 'custom' ? value('extra') : value('waste');
      const price = value('price');
      if (extra.trim().startsWith('-') || price.trim().startsWith('-'))
        throw Error('Price and extra material must be zero or more.');
      const { cost, purchase, waste } = estimate(net, extra, price);
      const costLines = [
        'Measured area · ' + areaText(net),
        'Extra material · ' + areaText(waste),
        'Total area to purchase · ' + areaText(purchase),
      ];
      if (cost) costLines.push('Estimated cost · ' + cost);
      lines('cost-results', costLines, costLines.length - 1);
      if (waste.n)
        steps.push(
          areaText(net) +
            ' + ' +
            extra +
            '% = ' +
            areaText(purchase) +
            ' to purchase.',
        );
      if (cost) steps.push(purchase.show(6) + ' × £' + price + ' = ' + cost);
      lines('steps', steps, 0);
      lines('more-list', [
        net.over(ft2).show(6) + ' sq ft',
        net.over(yard.times(yard)).show(6) + ' sq yd',
        net.times(10000).show(4) + ' cm²',
        net.times(1000000).show(4) + ' mm²',
        ...(net.floor() >= 1000n
          ? [
              net.over(10000).show(6) + ' ha',
              net.over(ft2).over(43560).show(6) + ' acres',
            ]
          : []),
      ]);
      result(areaText(net), net.over(ft2).show(2) + ' sq ft');
    } catch (e) {
      result('', '', (e as Error).message);
      lines('steps', []);
      lines('more-list', []);
    }
  }
  root.oninput = (e) => {
    const el = e.target as HTMLInputElement,
      d = el.closest<HTMLElement>('.dimension');
    if (d) {
      if (el.matches('.unit')) changeUnit(d);
      else source.delete(d);
    }
    render();
  };
  function add(minus: boolean) {
    const row = template.cloneNode(true) as HTMLElement;
    row.dataset.minus = String(minus);
    field(row, '.room-name').placeholder = 'Area ' + ++count;
    for (const el of list(row, '.value')) {
      el.removeAttribute('id');
      (el as HTMLInputElement).value = '';
    }
    areas.append(row);
    render();
    field(row, '.room-name').focus();
  }
  get('add').onclick = () => add(false);
  get('subtract').onclick = () => add(true);
  areas.onclick = (e) => {
    const btn = (e.target as Element).closest('.remove');
    if (!btn) return;
    btn.closest('.space-row')!.remove();
    const next = rows().find((r) => r.dataset.minus !== 'true')!;
    if (next !== areas.firstElementChild) areas.prepend(next);
    const dims = list(next, '.value');
    dims[0].id = 'amount';
    dims[1].id = 'width';
    render();
    field(next, '.shape').focus();
  };
  list(root, '[data-preset]').forEach(
    (button, i) =>
      (button.onclick = () => {
        list(rows()[0], '.dimension').forEach((d, k) => {
          field(d, '.value').value = String(examples[i][k]);
          field(d, '.unit').value = 'm';
          d.dataset.unit = 'm';
          field(d, '.inch').hidden = true;
          field(d, '.inches').value = '';
          source.delete(d);
        });
        render();
      }),
  );
  get('reset').onclick = () => {
    count = 1;
    areas.replaceChildren(template.cloneNode(true));
    for (const id of ['price', 'extra', 'waste'])
      field(root, '#' + id).value = id === 'price' ? '' : '0';
    field(root, '#grid').checked = true;
    list(root, 'details').forEach(
      (d) => ((d as HTMLDetailsElement).open = d.id === 'drawing'),
    );
    render();
    get('amount').focus();
  };
  render();
}
