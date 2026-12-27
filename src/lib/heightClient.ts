import { cmPerInch, height, heightChart, heightFields, heightInches, heightPair,
  heightPresets, heightRanges, heightTitles } from './height';
import { spaced } from './display';
import { exact, type Exact } from './exact';

type Result = ReturnType<typeof height>;
type Input = Parameters<typeof height>[0];
const get = (id: string) => document.getElementById(id)!;

function chart(mode: string, result?: Result, follow = true) {
  const range = get('height-range') as HTMLSelectElement;
  const table = document.querySelector<HTMLTableElement>('#height-table')!;
  const ranges = heightRanges(mode);
  const title = heightTitles[mode];
  if (range.dataset.mode !== mode) {
    range.dataset.mode = mode;
    range.replaceChildren(...ranges.map(r => new Option(r.label, String(r.start))));
    range.disabled = false;
    get('caption-0').textContent = title;
    get('chart-link').textContent = title + ' ↓';
    get('height-range-label').textContent = mode === 'pair' ? 'Feet and inches range' :
      ({cm:'Centimetre',m:'Metre',ft:'Decimal feet',in:'Total inches'} as Record<string,string>)[mode] + ' range';
  }
  if (follow && result) {
    // Use the unrounded value for browsing as well as matching.
    const [n,d] = result.key.split('/');
    const position = Number(n) / Number(d ?? 1);
    const active = ranges.find(r => position >= r.min && position < r.max);
    if (active) range.value = String(active.start);
  }
  if (table.dataset.range !== mode + range.value) {
    table.dataset.range = mode + range.value;
    const grid = heightChart(mode, Number(range.value));
    grid.headers.forEach((label,i) => table.tHead!.rows[0].cells[i].textContent = label);
    grid.rows.forEach((values,i) => values.forEach((text,j) =>
      table.tBodies[0].rows[i].cells[j].textContent = text));
  }
  for (const row of table.tBodies[0].rows) {
    if (row.cells[mode === 'pair' ? 1 : 0].textContent === result?.key)
      row.setAttribute('aria-current','true');
    else row.removeAttribute('aria-current');
  }
  range.onchange = () => chart(mode, result, false);
}

function draw(first?: Exact, second?: Exact) {
  const figure = get('height-figure');
  figure.hidden = !first || !second;
  const legend = get('height-legend'), status = get('height-difference');
  if (!first || !second) {
    legend.textContent = status.textContent = '';
    return;
  }
  const a = first.times(cmPerInch), b = second.times(cmPerInch);
  const order = a.n * b.d - b.n * a.d;
  const diff = order > 0n ? a.minus(b) : b.minus(a);
  legend.textContent = spaced('First height ' + a.show(3) + ' cm · Second height ' + b.show(3) + ' cm');
  const difference = diff.over(cmPerInch);
  const relation = difference.full(false) === difference.show(2,false) ? ' or ' : ' or about ';
  const verdict = order === 0n ? 'Both are the same height.' :
    (order > 0n ? 'The first person' : 'The second person') + ' is taller.';
  status.textContent = spaced(verdict + ' The difference is ' + diff.show(3) + ' cm' +
    relation + difference.show(2) + ' in.');

  const taller = order > 0n ? a : b;
  const max = taller.floor() >= 140n && taller.floor() < 200n ? exact(200) : taller;
  const ruler = get('ruler');
  ruler.replaceChildren();
  for (let i = 0; i <= 4; i++) {
    const y = 232 - i * 52;
    const line = document.createElementNS('http://www.w3.org/2000/svg','path');
    line.setAttribute('d', 'M56 ' + y + 'H309');
    line.setAttribute('stroke','var(--color-control)');
    line.setAttribute('stroke-width','1');
    line.setAttribute('stroke-dasharray','6 5');
    const tick = document.createElementNS(line.namespaceURI,'text');
    tick.setAttribute('x','53');
    tick.setAttribute('y',String(y + 5));
    tick.setAttribute('text-anchor','end');
    const value = max.times(i).over(4);
    const label = value.show(2,false);
    tick.textContent = label.length > 6 ? Number(label).toExponential(1) : label;
    if (tick.textContent.length > 6) {
      tick.setAttribute('textLength','49');
      tick.setAttribute('lengthAdjust','spacingAndGlyphs');
    }
    ruler.append(line, tick);
  }
  [a,b].forEach((value,i) => {
    const scale = Number(value.over(max).show(12,false)) * 208 / 200;
    get('figure-'+i).setAttribute('transform',
      'translate(' + (i ? 250 : 130) + ' 232) scale(' + scale + ') translate(0 -200)');
  });
}

export function setupHeight(change: (input:Input) => void) {
  const compare = get('compare-heights') as HTMLDetailsElement;
  const units = get('height-units') as HTMLDetailsElement;
  const presets = get('height-presets');
  const people = [0,1].map(i => {
    const group = get('person-'+i);
    const mode = group.querySelector('select')!;
    const [raw,extra] = group.querySelectorAll('input');
    const error = get('person-error-'+i);
    let value: Exact | undefined;
    function sync(next: Exact | undefined) {
      value = next;
      group.querySelector('label span')!.textContent = mode.value === 'cm' ? 'Height (cm)' : 'Feet';
      extra.parentElement!.hidden = mode.value !== 'pair';
      const fields = value && heightFields(value, mode.value);
      raw.value = fields?.raw ?? '';
      extra.value = fields?.extra ?? '';
      error.textContent = value ? '' : 'Enter a valid height.';
      for (const field of [raw,extra]) field.removeAttribute('aria-invalid');
    }
    function edit() {
      const input = {mode:mode.value, raw:raw.value, extra:extra.value};
      for (const field of [raw,extra]) field.removeAttribute('aria-invalid');
      try {
        value = heightInches(input);
        error.textContent = '';
      } catch (e) {
        value = undefined;
        error.textContent = (e as Error).message;
        (document.activeElement === extra ? extra : raw).setAttribute('aria-invalid','true');
      }
      if (i === 0) change(input);
      draw(people[0].value, people[1].value);
    }
    mode.onchange = () => sync(value);
    raw.oninput = extra.oninput = edit;
    function normalise() {
      if (value && (heightPair(raw.value) || (mode.value === 'pair' && Number(extra.value.replaceAll(',','')) >= 12))) {
        if (mode.value === 'pair') {
          const fields = heightFields(value,'pair',true);
          raw.value = fields.raw;
          extra.value = fields.extra;
          if (i === 0) change(fields);
        } else sync(value);
      }
    }
    for (const input of [raw,extra]) {
      input.onblur = normalise;
      input.onkeydown = e => { if (e.key === 'Enter') normalise(); };
    }
    return {sync, mode, group, get value() { return value; }};
  });

  function reset() {
    units.open = compare.open = false;
    people.forEach(person => person.mode.value = 'cm');
    people[1].sync(heightInches({mode:'cm',raw:'165',extra:''}));
  }
  reset();
  return {
    reset,
    render(mode: string, result?: Result) {
      mode = result?.mode ?? mode;
      units.hidden = !result;
      get('height-more').textContent = spaced(result?.more ?? '');
      get('secondary').hidden = !result?.secondary;
      get('secondary').textContent = result?.secondary ?? '';
      const pair = mode === 'pair';
      presets.hidden = !pair && mode !== 'cm';
      presets.setAttribute('aria-label', pair ? 'Common heights in feet and inches' : 'Common heights in centimetres');
      presets.querySelectorAll('button').forEach((button,i) => {
        const n = heightPresets[pair ? 'pair' : 'cm'][i];
        const feet = Math.floor(n / 12), inches = n % 12;
        button.textContent = pair ? feet + '′' + inches + '″' : String(n);
        button.setAttribute('aria-label',pair ? feet + ' ft ' + inches + ' in' : n + ' cm');
        button.setAttribute('aria-pressed',String(result?.key === String(n)));
        button.onclick = () => change({mode,raw:String(pair ? feet : n),extra:String(pair ? inches : 0)});
      });
      chart(mode,result);
      if (!people[0].group.contains(document.activeElement)) people[0].sync(result?.inches);
      draw(result?.inches,people[1].value);
    },
  };
}
