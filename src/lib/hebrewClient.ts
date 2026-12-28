import { today, ukDate } from './calendar';
import {
  firstYear,
  hebrewScriptDate,
  lastYear,
  supported,
  toHebrew,
  yearInfo,
} from './hebrewDates';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;

let browsedYear = 5787;
let activeHighlightKey = '';

function renderMonthTable(year: number) {
  if (!supported) return;
  const clamped = Math.min(Math.max(year, firstYear), lastYear);
  browsedYear = clamped;
  const yStr = String(clamped);
  const info = yearInfo(yStr);

  get('caption-0').textContent = `Hebrew calendar for ${yStr}`;
  get('chart-link').textContent = `View Hebrew calendar for ${yStr} ↓`;
  const yearSel = document.getElementById('he-table-year') as HTMLSelectElement | null;
  if (yearSel) yearSel.value = yStr;
  const prevBtn = document.getElementById('he-prev-year') as HTMLButtonElement | null;
  const nextBtn = document.getElementById('he-next-year') as HTMLButtonElement | null;
  if (prevBtn) prevBtn.disabled = clamped <= firstYear;
  if (nextBtn) nextBtn.disabled = clamped >= lastYear;

  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]');
  if (!table) return;
  const body = table.tBodies[0];
  body.replaceChildren();
  const [activeYear, activeMonth] = activeHighlightKey.split('|');
  for (const rowData of info.monthRows) {
    const tr = body.insertRow();
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = rowData.name;
    const td = document.createElement('td');
    td.textContent = rowData.firstLong;
    tr.append(th, td);
    if (activeYear === yStr && activeMonth === rowData.name) {
      tr.setAttribute('aria-current', 'true');
    }
  }
}

export function bindHebrewUI(setToday: (dateStr: string) => void) {
  const todayBtn = document.getElementById('he-today');
  if (todayBtn) {
    todayBtn.onclick = () => {
      setToday(ukDate(today(Date.now())));
    };
  }
  const prevBtn = document.getElementById('he-prev-year');
  const nextBtn = document.getElementById('he-next-year');
  const yearSel = document.getElementById('he-table-year') as HTMLSelectElement | null;
  if (prevBtn) prevBtn.onclick = () => renderMonthTable(browsedYear - 1);
  if (nextBtn) nextBtn.onclick = () => renderMonthTable(browsedYear + 1);
  if (yearSel) {
    yearSel.addEventListener('change', () => {
      renderMonthTable(Number(yearSel.value));
    });
  }
}

export function renderHebrew(v: Values, answer?: Answer) {
  const todayBtn = document.getElementById('he-today');
  if (todayBtn) todayBtn.hidden = v.mode !== 'civil';

  const scriptEl = get('he-script');
  const yearBox = get('he-year-summary');

  if (!answer || !supported) {
    scriptEl.hidden = true;
    scriptEl.textContent = '';
    yearBox.hidden = true;
    activeHighlightKey = '';
    return;
  }

  if (v.mode === 'range') {
    scriptEl.hidden = true;
    scriptEl.textContent = '';
    const info = yearInfo(v.year);
    yearBox.hidden = false;
    get('he-y-first').textContent = info.firstLong;
    get('he-y-last').textContent = info.lastLong;
    get('he-y-type').textContent = info.isLeap ? 'Leap year' : 'Ordinary year';
    get('he-y-months').textContent = String(info.monthCount);
    get('he-y-days').textContent = String(info.totalDays);
    activeHighlightKey = `${info.year}|`;
    renderMonthTable(Number(info.year));
    return;
  }

  yearBox.hidden = true;
  if (v.mode === 'hebrew') {
    const s = hebrewScriptDate(v.day, v.month, v.year);
    scriptEl.textContent = s;
    scriptEl.hidden = !s;
    activeHighlightKey = `${v.year}|${v.month}`;
    renderMonthTable(Number(v.year));
    return;
  }

  // Gregorian -> Hebrew
  const p = toHebrew(v.amount, v.sunset === 'after');
  const s = hebrewScriptDate(p.day, p.month, p.year);
  scriptEl.textContent = s;
  scriptEl.hidden = !s;
  activeHighlightKey = `${p.year}|${p.month}`;
  renderMonthTable(Number(p.year));
}

export function resetHebrewTable() {
  if (!supported) return;
  const p = toHebrew(ukDate(today(Date.now())));
  activeHighlightKey = `${p.year}|${p.month}`;
  renderMonthTable(Number(p.year));
}
