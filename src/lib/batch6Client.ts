import type { Values, Answer } from './toolForm';
import { months, supported } from './hebrewDates';
import { storageUnits } from './terabytes';
const get = (id: string) => document.getElementById(id)!;
const tabs = Array.from(
  document.querySelectorAll<HTMLButtonElement>('[data-tab]'),
);
export function bindTabs(select: (mode: string) => void) {
  tabs.forEach((tab, i) => {
    tab.onclick = () => select(tab.dataset.tab!);
    tab.onkeydown = (e) => {
      const next: Record<string, number> = {
        Home: 0,
        End: tabs.length - 1,
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
      };
      if (!(e.key in next)) return;
      e.preventDefault();
      const target = tabs[next[e.key]];
      target.focus();
      target.click();
    };
  });
}
export function calendarMonths(v: Values) {
  if (!supported || v.mode !== 'hebrew') return;
  const menu = get('month') as HTMLSelectElement;
  if (menu.dataset.year === v.year && menu.value === v.month) return;
  let list: string[] = [];
  try {
    list = [...months(v.year).keys()];
  } catch {
    /* An incomplete year has no selectable months. */
  }
  menu.replaceChildren(...list.map((name) => new Option(name, name)));
  menu.dataset.year = v.year;
  if (!list.length) return;
  if (!list.includes(v.month))
    v.month = list.includes('Adar') ? 'Adar' : 'Adar I';
  menu.value = v.month;
}
export function batch6Fields(
  id: string,
  v: Values,
  _result: Answer | undefined,
) {
  if (tabs.length) {
    for (const tab of tabs) {
      const selected = tab.dataset.tab === v.mode;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute('aria-selected', String(selected));
    }
    get('entry-panel').setAttribute('aria-labelledby', 'tab-' + v.mode);
  }
  if (id === 'hebrew') {
    get('amount-help').textContent =
      v.mode === 'range'
        ? 'Enter a Hebrew year from 5700 to 5900.'
        : v.mode === 'hebrew'
          ? 'Choose the year first to see its months.'
          : 'Choose ‘After sunset’ if the sun had already set when the event took place.';
    return;
  }
  if (id !== 'terabytes') return;
  const reverse = v.direction === 'reverse';
  const [small, big] = storageUnits(v.mode);
  const names: Record<string, string> = {
    GB: 'Gigabytes',
    TB: 'Terabytes',
    GiB: 'Gibibytes',
    TiB: 'Tebibytes',
  };
  const u = reverse ? big : small;
  get('amount-label').textContent = names[u] + ' (' + u + ')';
}
