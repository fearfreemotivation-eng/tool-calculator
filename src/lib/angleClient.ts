import { angleTable, type angle } from './angle';
import { decimal } from './measure';

type Result = ReturnType<typeof angle>;
const get = (id: string) => document.getElementById(id)!;

function chart(reverse: boolean) {
  const table = get('angle-table') as HTMLTableElement;
  if ((table.dataset.order === 'reverse') === reverse) return;
  table.dataset.order = reverse ? 'reverse' : 'forward';
  const title =
    (reverse ? 'Radians to degrees' : 'Degrees to radians') +
    ' conversion chart';
  get('caption-0').textContent = get('angle-chart-link').textContent = title;
  get('chart-link').textContent = title + ' ↓';
  const order = reverse ? [1, 2, 0] : [0, 1, 2];
  const rows = [angleTable.headers, ...angleTable.rows];
  Array.from(table.rows).forEach((row, i) => {
    order.forEach((col, j) => (row.cells[j].textContent = rows[i][col]));
  });
}

function draw({ turns, remainder, part, deg }: Result) {
  const count = turns < 0 ? -turns : turns;
  const direction = deg < 0 ? 'clockwise' : 'counterclockwise';
  const label: string[] = [];
  if (count)
    label.push(
      count + (count === 1n || count === 1 ? ' full turn' : ' full turns'),
    );
  if (remainder && count) label.push(decimal(Math.abs(remainder), 10) + '°');
  else if (part && part.length <= 8) label.push(part + ' turn');
  get('angle-description').textContent = deg
    ? decimal(deg, 10) +
      '° · ' +
      (label.length ? label.join(' plus ') + ' ' : '') +
      direction
    : '0° · No rotation';

  // SVG y increases downwards. Draw one loop for any non-zero whole-turn angle.
  const sweep = deg < 0 ? 1 : 0;
  const arc = remainder || (deg ? (sweep ? -360 : 360) : 0);
  const theta = (remainder * Math.PI) / 180;
  const x = Math.cos(theta),
    y = -Math.sin(theta);
  const path = remainder
    ? 'M196 110 A66 66 0 ' +
      Number(Math.abs(arc) > 180) +
      ' ' +
      sweep +
      ' ' +
      (130 + 66 * x) +
      ' ' +
      (110 + 66 * y)
    : deg
      ? 'M196 110 a66 66 0 1 ' +
        sweep +
        ' -132 0 a66 66 0 1 ' +
        sweep +
        ' 132 0'
      : '';
  get('angle-arc').setAttribute('d', path);
  get('angle-arrow').setAttribute('d', deg ? 'M-8 9 L0 -9 L8 9Z' : '');
  get('angle-arrow').setAttribute(
    'transform',
    'rotate(' +
      -arc / 2 +
      ' 130 110) translate(196 110) rotate(' +
      sweep * 180 +
      ')',
  );
  get('end-ray').setAttribute('x2', String(130 + 92 * x));
  get('end-ray').setAttribute('y2', String(110 + 92 * y));
  get('angle-tip').setAttribute('cx', String(130 + 92 * x));
  get('angle-tip').setAttribute('cy', String(110 + 92 * y));
}

export function renderAngle(reverse: boolean, result?: Result) {
  chart(reverse);
  get('symbols').hidden = get('rad-presets').hidden = !reverse;
  get('presets').hidden = reverse;
  get('copy-decimal').hidden = !result?.detail || result.key === '0' || reverse;
  (get('copy-decimal') as HTMLButtonElement).disabled = !result;
  get('copy').querySelector('span')!.textContent = reverse
    ? 'Copy degrees'
    : result && !result.pi
      ? 'Copy decimal'
      : 'Copy exact';
  const steps = get('angle-steps');
  steps.replaceChildren();
  get('angle-figure').hidden = !result;
  if (!result) {
    get('angle-description').textContent = '';
    for (const id of ['angle-arc', 'angle-arrow']) get(id).removeAttribute('d');
    return;
  }
  draw(result);
  function line(title: string, calculation: string) {
    const heading = document.createElement('strong'),
      p = document.createElement('p');
    heading.textContent = title;
    p.textContent = calculation;
    steps.append(heading, p);
  }
  if (reverse)
    line('Radians to degrees formula', 'Degrees = Radians × 180 ÷ π');
  else line('Degrees to radians formula', 'Radians = Degrees × π ÷ 180');
  result.steps.forEach(([title, expression], i) =>
    line(i + 1 + '. ' + title, expression),
  );
}
