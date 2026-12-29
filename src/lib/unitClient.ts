import { consume } from './prefill';
import './tableOverflow';
import { exact, type Exact } from './exact';
import {
  yard,
  chart,
  reading,
  amount,
  convert,
  names,
  presets,
  plural,
  type Converter,
} from './unitMath';
import { setupSpace } from './spaceClient';
import { quantities } from './display';
import { isBatch } from '../batch9Tools';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;
const root = get('calculator') as HTMLFieldSetElement;
function lines(id: string, values: string[], selected = -1) {
  get(id).replaceChildren(
    ...values.map((s, i) => {
      const p = document.createElement('p');
      p.textContent = s;
      if (i === selected) p.className = 'selected';
      return p;
    }),
  );
}
function showChart(
  grid: { title: string; headers: string[]; rows: string[][] },
  match: number,
  col = -1,
) {
  const heading = get('caption-0'),
    link = get('chart-link'),
    table = document.querySelector<HTMLTableElement>('.reference-frame table')!;
  const section = heading.parentElement!;
  heading.textContent = grid.title;
  section.id = grid.title.toLowerCase().replaceAll(' ', '-');
  link.textContent = grid.title + ' ↓';
  link.setAttribute('href', '#' + section.id);
  table.dataset.columns = String(grid.headers.length);
  const draw = (cells: string[], row: number) => {
    const tr = document.createElement('tr');
    if (row >= 0 && row === match) tr.setAttribute('aria-current', 'true');
    cells.forEach((text, i) => {
      const cell = document.createElement(row < 0 || !i ? 'th' : 'td');
      if (cell instanceof HTMLTableCellElement && cell.tagName === 'TH')
        cell.scope = row < 0 ? 'col' : 'row';
      if (col === i) cell.className = 'chosen-column';
      cell.textContent = text;
      tr.append(cell);
    });
    return tr;
  };
  table.tHead!.replaceChildren(draw(grid.headers, -1));
  table.tBodies[0].replaceChildren(...grid.rows.map(draw));
}
function fitInputs() {
  for (const el of root.querySelectorAll<HTMLInputElement>('.number input')) {
    el.style.removeProperty('font-size');
    if (!el.clientWidth || el.scrollWidth <= el.clientWidth) continue;
    const px = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize =
      Math.max(13, Math.floor((px * (el.clientWidth - 3)) / el.scrollWidth)) +
      'px';
  }
}
function result(main = '', detail = '', error = '', second = '') {
  const out = get('result');
  fitInputs();
  out.replaceChildren();
  if (main)
    for (const { digits, unit } of quantities(main)) {
      const part = document.createElement('span'),
        small = document.createElement('small');
      part.textContent = digits;
      if (unit) {
        small.textContent = ' ' + unit;
        part.append(small);
      }
      out.append(part);
    }
  get('detail').textContent = detail;
  get('error').textContent = error;
  get('error').hidden = !error;
  get('fallback').textContent = '';
  get('status').textContent = '';
  const dual = get('dual');
  if (dual) {
    const forward = root.dataset.reverse !== 'true';
    dual.children[1].toggleAttribute('hidden', !forward);
    dual.querySelector('strong')!.textContent = forward
      ? 'UK long tons'
      : 'Result';
    get('second').textContent = second;
    get('copy').setAttribute(
      'aria-label',
      forward ? 'Copy UK long tons' : 'Copy metric tonnes',
    );
  }
  for (const key of ['copy', 'copy-second']) {
    const b = get(key) as HTMLButtonElement;
    if (!b) continue;
    b.disabled = key === 'copy' ? !main : !second;
    const label = b.querySelector('span') ?? b;
    label.textContent = 'Copy';
    const value =
      key === 'copy-second'
        ? second + ' US short tons'
        : second
          ? main + ' UK long tons'
          : main;
    b.onclick = async () => {
      try {
        await navigator.clipboard.writeText(value);
        if (get('result').textContent?.replaceAll(' ', ' ') !== main) return;
        label.textContent = 'Copied';
        if (dual) get('status').textContent = value + ' copied';
        window.setTimeout(() => (label.textContent = 'Copy'), 2200);
      } catch {
        get('fallback').textContent = 'Select and copy: ' + value;
      }
    };
  }
  get('announcement').textContent = second
    ? main + ' UK long tons, ' + second + ' US short tons'
    : main;
}
function setup(id: Converter) {
  const box = input('amount'),
    places = input('places'),
    kind = input('type'),
    swap = input('swap');
  let reverse = false,
    generated: Exact | undefined,
    current: Exact | undefined;
  const length = id === 'yards',
    pair = id === 'tonnes';
  const type = () => Number(kind?.value ?? 0);
  function render() {
    const i = type(),
      p = +places.value;
    root.dataset.reverse = String(reverse);
    if (pair)
      get('type-label').textContent = reverse ? 'Input type' : 'Swap with';
    const label = length
      ? reverse
        ? 'Yards'
        : 'Metres'
      : pair
        ? reverse
          ? names[i] + 's'
          : 'Metric tonnes'
        : reverse
          ? 'Kilograms'
          : i
            ? names[i] + 's'
            : 'Metric tonnes';
    get('amount-label').textContent = label;
    swap.setAttribute(
      'aria-label',
      'Swap to ' +
        (length
          ? reverse
            ? 'metres'
            : 'yards'
          : pair
            ? reverse
              ? 'metric tonnes'
              : names[i] + 's'
            : reverse
              ? names[i] + 's'
              : 'kilograms'),
    );
    if (generated) box.value = generated.show(p, false);
    try {
      current = generated ?? amount(box.value);
      box.removeAttribute('aria-invalid');
      const r = reading(id, current, reverse, i, p, !!generated);
      result(r.main, r.detail, '', r.second);
      lines('steps', [r.heading, ...r.steps], 0);
      if (id === 'tons') {
        lines(
          'more-list',
          [
            ...r.more.map(
              (v, j) =>
                (reverse ? names[j] + 's' : plural(names[j], current!)) +
                ' · ' +
                v,
            ),
            reverse
              ? 'These readings all describe the same mass.'
              : 'Each line uses the same number of tons with a different definition.',
          ],
          i,
        );
      }
      if (length) {
        lines('more-list', r.more);
        const x = current.show(generated ? p : 8);
        lines('difference', [
          x +
            ' ' +
            plural('metre', current) +
            ' ≈ ' +
            current.over(yard).show(p) +
            ' yards',
          x +
            ' ' +
            plural('yard', current) +
            ' ≈ ' +
            current.times(yard).show(p) +
            ' metres',
          'For equal numbers of metres and yards, the difference is ' +
            current.times(exact(1).minus(yard)).show(p) +
            ' m.',
        ]);
      }
    } catch {
      current = undefined;
      box.setAttribute('aria-invalid', 'true');
      result(
        '',
        '',
        'Enter a non-negative number or a fraction with a non-zero denominator.',
      );
      for (const k of ['steps', 'more-list', 'difference'])
        if (get(k)) lines(k, []);
    }
    swap.disabled = !current;
    const grid = chart(id, reverse, i, p);
    showChart(
      grid,
      grid.inputs.findIndex((v) => current?.minus(v).n === 0n),
      id === 'tons' ? i + 1 : -1,
    );
    const values = presets(id, reverse);
    root
      .querySelectorAll<HTMLButtonElement>('[data-preset]')
      .forEach((b, j) => {
        const v = values[j];
        b.textContent = String(v);
        b.dataset.preset = String(v);
        b.setAttribute('aria-label', v + ' ' + label);
        b.setAttribute('aria-pressed', String(current?.minus(v).n === 0n));
        b.onclick = () => {
          generated = undefined;
          box.value = String(v);
          render();
        };
      });
  }
  box.oninput = () => {
    generated = undefined;
    render();
  };
  places.onchange = render;
  if (kind) kind.onchange = render;
  swap.onclick = () => {
    if (current) {
      generated = convert(id, current, reverse, type());
      reverse = !reverse;
      render();
      box.focus();
    }
  };
  get('reset').onclick = () => {
    generated = undefined;
    reverse = false;
    box.value = '1';
    places.value = id === 'tons' ? '2' : '4';
    if (kind) kind.value = pair ? '1' : '0';
    root.querySelectorAll('details').forEach((d) => (d.open = false));
    render();
    box.focus();
  };
  render();
}
const id = root?.dataset.id;
if (id && isBatch(id)) {
  root.disabled = false;
  new ResizeObserver(fitInputs).observe(root);
  if (id === 'sqm') setupSpace({ lines, result, showChart });
  else {
    setup(id);
    const fill = consume();
    if (fill) {
      if (id === 'tons') input('type').value = fill.pair.startsWith('uk ') ? '1' : fill.pair.startsWith('us ') ? '2' : '0';
      input('amount').value = fill.amount;
      input('amount').dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
}
