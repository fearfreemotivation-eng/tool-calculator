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
  result: Answer | undefined,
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
          : 'Today uses London time. Choose after sunset manually.';
    return;
  }
  if (!['mpg', 'knots', 'exam', 'terabytes'].includes(id)) return;
  const reverse = v.direction === 'reverse';
  const [small, big] = storageUnits(v.mode);
  const unit = id === 'mpg' ? v.gallon + ' mpg' : id === 'knots' ? 'kn' : small;
  if (id === 'mpg')
    get('amount-label').textContent = reverse
      ? 'Kilometres per litre (km/L)'
      : 'Miles per gallon (mpg)';
  if (id === 'knots')
    get('amount-label').textContent = reverse
      ? 'Miles per hour (mph)'
      : 'Knots (kn)';
  if (id === 'terabytes') {
    const names: Record<string, string> = {
      GB: 'Gigabytes',
      TB: 'Terabytes',
      GiB: 'Gibibytes',
      TiB: 'Tebibytes',
    };
    const u = reverse ? big : small;
    get('amount-label').textContent = names[u] + ' (' + u + ')';
    return;
  }
  get('presets').hidden = reverse;
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    '[data-preset]',
  )) {
    const key = button.dataset.preset!;
    const raw = id === 'exam' ? v.rate : v.amount;
    button.setAttribute(
      'aria-pressed',
      String(
        !!result && !reverse && Number(raw.replaceAll(',', '')) === Number(key),
      ),
    );
    button.setAttribute(
      'aria-label',
      id === 'exam' ? 'Set allowance to 25%' : key + ' ' + unit,
    );
  }
}
