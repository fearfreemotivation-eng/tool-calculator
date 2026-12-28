import type { Values, Answer } from './toolForm';
import { today, days, ukDate } from './calendar';
import { longDate, yearOf } from './civil';
import { ageExample, yearTable } from './birthYear';
import { upcomingDates, targetDate } from './until';

const get = (id: string) => document.getElementById(id)!;
const field = (id: string) => get(id) as HTMLInputElement;
const text = (id: string, value = '') => {
  if (get(id).textContent !== value) get(id).textContent = value;
};
function table(node: HTMLTableElement, headers: string[], rows: string[][]) {
  node.replaceChildren();
  const head = node.createTHead().insertRow();
  for (const label of headers) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = label;
    head.append(cell);
  }
  const body = node.createTBody();
  return rows.map((row) => {
    const tr = body.insertRow();
    row.forEach((value, i) => {
      const cell = document.createElement(i ? 'td' : 'th');
      if (!i) cell.setAttribute('scope', 'row');
      cell.textContent = value;
      tr.append(cell);
    });
    return tr;
  });
}
function upcoming(answer: Answer | undefined, half: boolean) {
  const rows = answer?.upcoming ?? [];
  const headers = [
    half ? 'Half birthday' : 'Birthday',
    'Day',
    ...(rows[0]?.length === 3 ? ['Age'] : []),
  ];
  const lines = table(get('upcoming') as HTMLTableElement, headers, rows);
  for (const row of lines) {
    const age = row.cells[2];
    if (age?.textContent?.includes('½'))
      age.setAttribute(
        'aria-label',
        age.textContent.replace('½', ' and a half years'),
      );
  }
}
function cycle(answer?: Answer) {
  const timeline = get('timeline');
  timeline.replaceChildren();
  text('cycle-note');
  if (!answer?.cycle) return;
  const rows = answer.cycle;
  const progress = document.createElement('progress');
  const start = rows[0][1],
    end = rows.at(-1)![1];
  progress.max = days(start, end);
  progress.value = days(
    start,
    rows.find(([name]) => name.includes('Today'))![1],
  );
  progress.setAttribute('aria-label', 'Today in this birthday cycle');
  const list = document.createElement('ol');
  for (const [label, day] of rows) {
    const item = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = label;
    item.append(title, ' · ' + longDate(day));
    list.append(item);
  }
  timeline.append(progress, list);
  if (field('amount').value === '29' && +field('month').value === 2)
    text(
      'cycle-note',
      'In non-leap years the timeline uses 1 March. Your half birthday stays on 29 August.',
    );
}
function showExample(ref: string) {
  const box = get('age-example');
  box.replaceChildren();
  for (const parts of ageExample(ref)) {
    const p = document.createElement('p');
    parts.forEach((s, i) => {
      if (i % 2) {
        const bold = document.createElement('strong');
        bold.textContent = s;
        p.append(bold);
      } else p.append(s);
    });
    box.append(p);
  }
}
export function dateUI(id: string, change: (data: Values) => void) {
  const half = id === 'birthday',
    personal = id === 'birthDate',
    years = id === 'birthYear',
    until = id === 'until';
  const grid = document.querySelector('article table') as HTMLTableElement;
  const presetButtons =
    document.querySelectorAll<HTMLButtonElement>('#presets button');
  let refreshed = '',
    lastAge = '',
    lastMode = '',
    example = false;
  function selectEvent(key: string) {
    const custom = key === 'personal';
    change({
      preset: key,
      amount: custom ? '' : targetDate(key, Date.now()),
      time: '00:00',
      fold: 'BST',
      'birth-day': '',
      'birth-month': '',
    });
    if (custom) field('birth-day').focus();
  }
  function events(now: number, answer?: Answer) {
    const current = today(now);
    if (current !== refreshed) {
      const items = upcomingDates(now);
      const rows = table(
        grid,
        ['Event', 'Date', 'Days left'],
        items.map((item) => item.cells),
      );
      rows.forEach((row, i) => {
        const b = document.createElement('button');
        b.className = 'link';
        b.textContent = items[i].cells[0];
        b.onclick = () => {
          selectEvent(items[i].key);
          field('amount').focus({ preventScroll: true });
          get('calculator').scrollIntoView({ block: 'start' });
        };
        row.cells[0].replaceChildren(b);
        row.dataset.date = items[i].date;
      });
      refreshed = current;
    }
    for (const row of grid.tBodies[0].rows)
      row.setAttribute(
        'aria-current',
        String(row.dataset.date === answer?.key),
      );
  }
  function chart(v: Values, now: number, answer?: Answer, browse = false) {
    const custom = v.asOf && /^\d{4}-/.test(v.asOf);
    const ref = custom ? v.asOf : today(now),
      reverse = v.direction === 'reverse',
      turn = !reverse && v.mode === 'turn';
    const range = field('year-range');
    const age = answer?.key;
    if (
      !browse &&
      age !== undefined &&
      +age <= 100 &&
      (age !== lastAge || lastMode !== v.direction + v.mode)
    )
      range.value = String(Math.min(90, Math.floor(+age / 10) * 10));
    lastAge = age ?? '';
    lastMode = v.direction + v.mode;
    const data = yearTable(ref, +range.value, turn);
    const rows = table(grid, data.headers, data.rows);
    grid.dataset.columns = String(data.headers.length);
    for (const row of rows) {
      if (row.cells[0].textContent === age) {
        row.setAttribute('aria-current', 'true');
        for (const cell of Array.from(row.cells).slice(1))
          if (cell.textContent === answer?.born) cell.style.fontWeight = '700';
      }
    }
    const context = turn
      ? 'Age turned in ' + yearOf(ref) + '.'
      : ref.endsWith('12-31')
        ? 'No birthday is still due.'
        : 'A birthday on this date counts as passed.';
    get('caption-0').nextElementSibling!.textContent =
      'As of ' +
      ukDate(ref) +
      (custom ? '' : ' in London') +
      '. ' +
      (reverse ? 'By completed age. ' : '') +
      context;
    range.onchange = () => chart(v, now, answer, true);
    if (refreshed !== ref) {
      showExample(ref);
      refreshed = ref;
    }
    const period = custom ? 'in ' + yearOf(ref) : 'this year';
    (get('mode') as HTMLSelectElement).options[1].textContent =
      'Turning ' + period;
    text(
      'had-label',
      custom
        ? 'Had your birthday by ' + longDate(ref) + '?'
        : 'Had your birthday this year?',
    );
    text(
      'amount-label',
      reverse
        ? 'Birth date (DD/MM/YYYY)'
        : turn
          ? 'Age you turn ' + period
          : 'Your age',
    );
    text(
      'amount-help',
      reverse
        ? 'Enter eight digits for day, month and year.'
        : turn
          ? 'Use the age you reach by 31 December.'
          : custom
            ? 'A birthday on the selected date counts as Yes.'
            : 'Count a birthday today as Yes. Dates use London time.',
    );
    get('example-date').hidden = !reverse || !example;
    get('presets').hidden = reverse;
    get('date-extras').hidden = !answer?.range;
    get('bounds').querySelector('p')!.textContent = answer?.range ?? '';
    text('date-note', answer?.reference);
  }
  if (years) get('today').onclick = () => change({ asOf: '' });
  return {
    selectEvent,
    followAge() {
      lastAge = '';
    },
    example(value: boolean) {
      example = value;
    },
    reset() {
      lastAge = refreshed = '';
      example = false;
      document
        .querySelectorAll<HTMLDetailsElement>('#date-extras details')
        .forEach((d) => (d.open = false));
    },
    prepare(v: Values) {
      if (personal) {
        v.leap = +v.amount === 29 && +v.month === 2 ? 'yes' : 'no';
        if (v.leap === 'no') v.rule = field('rule').value = 'march';
        get('rule-help').hidden = v.leap === 'no';
        text(
          'rule-help',
          v.rule === 'actual'
            ? 'Only real 29 February dates are shown. Ages count calendar years.'
            : v.rule === 'feb'
              ? 'Celebrate on 28 February. Ages shown are for that birthday. Completed age changes on 1 March in non-leap years.'
              : 'Celebrate on 1 March in non-leap years. In leap years we use 29 February.',
        );
      }
      if (years && !field('asOf').validity.valid)
        throw Error('Complete the reference date or choose Today.');
      if (until) {
        get('personal').hidden = v.preset !== 'personal';
        if (v.preset === 'personal' && !v.amount) {
          if (!v['birth-day'] || !v['birth-month'])
            throw Error('Enter your birthday day and month.');
          v.amount = field('amount').value = targetDate(
            'personal',
            Date.now(),
            v['birth-day'],
            v['birth-month'],
          );
        }
      }
    },
    render(v: Values, now: number, answer?: Answer, light = false) {
      text('live-time', answer?.timer);
      if (light) return;
      if (until) events(now, answer);
      if (years) chart(v, now, answer);
      for (const b of presetButtons)
        b.setAttribute(
          'aria-pressed',
          String(
            until
              ? v.preset === b.dataset.preset
              : v.direction !== 'reverse' &&
                  !!answer &&
                  answer.key === b.dataset.preset,
          ),
        );
      if (half || personal) {
        const hideHelp=!!answer && !!v.year;
        get('amount-help').hidden=hideHelp;
        for(const key of ['amount','month','year']){
          field(key).setAttribute('aria-describedby',hideHelp?'error':'amount-help error');
        }
        text('countdown', answer?.countdown);
        text('date-note', answer?.note);
        if (answer?.note?.includes('½')) {
          const node = get('date-note');
          const [first, last] = answer.note.split('½');
          const visual = document.createElement('span'),
            spoken = document.createElement('span');
          visual.setAttribute('aria-hidden', 'true');
          visual.textContent = '½';
          spoken.className = 'sr-only';
          spoken.textContent = ' and a half';
          node.replaceChildren(first, visual, spoken, last);
        }
        get('date-extras').hidden = !answer;
        field('calendar').disabled = !answer;
        upcoming(answer, half);
        if (half) {
          cycle(answer);
          for (const row of grid.tBodies[0].rows)
            row.setAttribute(
              'aria-current',
              String(row.cells[0].textContent === answer?.key),
            );
        } else {
          text('weekend', answer?.reference);
          get('special').hidden = !answer?.special?.length;
          text('golden', answer?.special?.[0]);
          text('ten-thousand', answer?.special?.[1]);
          get('milestone-block').hidden = !answer?.milestones?.length;
          table(
            get('milestones') as HTMLTableElement,
            ['Age', 'Birthday'],
            answer?.milestones ?? [],
          );
        }
      }
    },
  };
}
