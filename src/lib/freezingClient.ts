import { fmt } from './convert';
import {
  formatFreezingDuration,
  freezingChart,
  latentHeat,
  readFreezing,
  readyTime,
  specificHeat,
} from './freezing';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;

let lastTotalSeconds: number | undefined;
let manualStartTime = false;

function currentLocalHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function setDisclosure(btnId: string, panelId: string, open: boolean, closed: string, openLabel: string) {
  get(btnId).setAttribute('aria-expanded', String(open));
  get(btnId).textContent = open ? openLabel : closed;
  get(panelId).hidden = !open;
}

function updateReadyTime() {
  const out = get('fz-ready-out');
  const err = get('fz-ready-error');
  const startEl = input('fz-start-time');
  startEl.removeAttribute('aria-invalid');
  err.hidden = true;
  err.textContent = '';

  if (lastTotalSeconds === undefined) {
    out.hidden = true;
    return;
  }
  try {
    const rt = readyTime(startEl.value, lastTotalSeconds);
    out.hidden = false;
    get('fz-r-start').textContent = rt.startText;
    get('fz-r-dur').textContent = formatFreezingDuration(lastTotalSeconds);
    get('fz-r-ready').textContent = rt.readyText;
  } catch (e) {
    out.hidden = true;
    startEl.setAttribute('aria-invalid', 'true');
    err.textContent = (e as Error).message;
    err.hidden = false;
  }
}

export function bindFreezingUI() {
  get('fz-calc-toggle').onclick = () => {
    const next = get('fz-calc-toggle').getAttribute('aria-expanded') !== 'true';
    setDisclosure('fz-calc-toggle', 'fz-calc-body', next, 'Show calculation ↓', 'Hide calculation ↑');
  };
  get('fz-ready-toggle').onclick = () => {
    const next = get('fz-ready-toggle').getAttribute('aria-expanded') !== 'true';
    if (next && !manualStartTime) {
      input('fz-start-time').value = currentLocalHHMM();
    }
    setDisclosure('fz-ready-toggle', 'fz-ready-body', next, 'When will my ice be ready?', 'Hide ready time');
    updateReadyTime();
  };
  input('fz-start-time').addEventListener('input', () => {
    manualStartTime = true;
    updateReadyTime();
  });
  // Temperature presets (auto-convert water temp to °F when Fahrenheit selected)
  document.querySelectorAll<HTMLButtonElement>('[data-fz-water]').forEach((btn) => {
    btn.onclick = () => {
      const c = Number(btn.dataset.fzWater);
      const unit = (get('startUnit') as HTMLSelectElement).value;
      const val = unit === 'F' ? fmt(c * 1.8 + 32, 1) : String(c);
      input('start').value = val;
      input('start').dispatchEvent(new Event('input', { bubbles: true }));
    };
  });
  document.querySelectorAll<HTMLButtonElement>('[data-fz-freezer]').forEach((btn) => {
    btn.onclick = () => {
      input('freezer').value = btn.dataset.fzFreezer!;
      input('freezer').dispatchEvent(new Event('input', { bubbles: true }));
    };
  });
}

export function resetFreezingUI() {
  manualStartTime = false;
  input('fz-start-time').value = currentLocalHHMM();
  setDisclosure('fz-calc-toggle', 'fz-calc-body', false, 'Show calculation ↓', 'Hide calculation ↑');
  setDisclosure('fz-ready-toggle', 'fz-ready-body', false, 'When will my ice be ready?', 'Hide ready time');
  const adv = document.getElementById('fz-advanced') as HTMLDetailsElement | null;
  if (adv) adv.open = false;
}

export function renderFreezing(v: Values, answer?: Answer) {
  const breakdown = get('fz-breakdown');
  const calcBody = get('fz-calc-body');
  const startLabel = get('start-label');
  if (startLabel) startLabel.textContent = v.startUnit === 'F' ? 'Water temperature (°F)' : 'Water temperature (°C)';

  // Update water temp preset labels for °C / °F
  document.querySelectorAll<HTMLButtonElement>('[data-fz-water]').forEach((btn) => {
    const c = Number(btn.dataset.fzWater);
    const name = c === 5 ? 'Chilled' : 'Room temp';
    btn.textContent = v.startUnit === 'F' ? `${name} · ${fmt(c * 1.8 + 32, 0)}°F` : `${name} · ${c}°C`;
  });

  if (!answer) {
    lastTotalSeconds = undefined;
    breakdown.hidden = true;
    calcBody.replaceChildren();
    updateReadyTime();
    return;
  }

  const s = readFreezing(v);
  lastTotalSeconds = s.total;
  breakdown.hidden = false;
  get('fz-cooling').textContent = formatFreezingDuration(s.cooling);
  get('fz-freezing').textContent = formatFreezingDuration(s.freezing);
  get('fz-water').textContent = `${fmt(s.ml * s.count, 3)} ml`;

  // Sync preset active states
  document.querySelectorAll<HTMLButtonElement>('#presets button').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.preset) === s.ml));
  });
  document.querySelectorAll<HTMLButtonElement>('[data-fz-water]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(Math.abs(s.start - Number(btn.dataset.fzWater)) < 0.05));
  });
  document.querySelectorAll<HTMLButtonElement>('[data-fz-freezer]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(s.freezer === Number(btn.dataset.fzFreezer)));
  });

  // Dynamic two-stage calculation steps
  const kg = s.ml / 1000;
  calcBody.replaceChildren();
  const lines = [
    { h: 'Stage 1 — Cooling water to 0 °C', p: `Cooling (s) = m × 4,180 × ln((T − F) ÷ (−F)) ÷ K` },
    { h: '', p: `${fmt(kg, 4)} × ${specificHeat.toLocaleString('en-GB')} × ln((${fmt(s.start, 2)} − (${fmt(s.freezer, 2)})) ÷ ${fmt(-s.freezer, 2)}) ÷ ${fmt(s.k, 5)} = ${fmt(s.cooling, 1)} s (${formatFreezingDuration(s.cooling)})` },
    { h: 'Stage 2 — Turning water into solid ice', p: `Freezing (s) = m × 334,000 ÷ (K × (−F))` },
    { h: '', p: `${fmt(kg, 4)} × ${latentHeat.toLocaleString('en-GB')} ÷ (${fmt(s.k, 5)} × ${fmt(-s.freezer, 2)}) = ${fmt(s.freezing, 1)} s (${formatFreezingDuration(s.freezing)})` },
    { h: 'Total estimated time', p: `${fmt(s.cooling, 1)} s + ${fmt(s.freezing, 1)} s = ${fmt(s.total, 1)} s ≈ ${formatFreezingDuration(s.total)}` },
    { h: 'Symbols', p: `m = water mass in kg (${fmt(kg, 4)} kg for one cube), T = water temperature in °C, F = freezer temperature in °C, K = heat transfer rate in W/K.` },
  ];
  for (const l of lines) {
    if (l.h) {
      const h = document.createElement('p');
      h.className = 'font-semibold mt-2';
      h.textContent = l.h;
      calcBody.append(h);
    }
    const p = document.createElement('p');
    p.textContent = l.p;
    calcBody.append(p);
  }

  updateReadyTime();

  // Dynamic reference chart using current start, freezer, and K
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]');
  if (table) {
    const rows = freezingChart(s.start, s.freezer, s.k);
    const body = table.tBodies[0];
    body.replaceChildren();
    for (const [vol, time] of rows) {
      const tr = body.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = vol;
      const td = document.createElement('td');
      td.textContent = time;
      tr.append(th, td);
      if (vol === `${fmt(s.ml, 4)} ml`) tr.setAttribute('aria-current', 'true');
    }
  }
}
