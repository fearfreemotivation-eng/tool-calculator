import { bytesChart, bytesChartTitle, bytesUnitsText } from './bytes';
import { exact } from './exact';
import { limitSummary } from './storage';
import type { Answer, Values } from './toolForm';

const get = (id: string) => document.getElementById(id)!;
const input = (id: string) => get(id) as HTMLInputElement;

const limitPresetValues = ['2', '5', '10', '25'];
let customLimitSelected = false;

export function formatLoadedFileStatus(size: number, multiple = false) {
  const count = size.toLocaleString('en-GB') + (size === 1 ? ' byte' : ' bytes');
  if (multiple) return 'Multiple files dropped — using the first file’s size (' + count + ').';
  if (size === 0) return 'Empty file loaded (0 bytes).';
  return 'File size loaded (' + count + ').';
}

export function setBytesFileStatus(message: string) {
  const status = get('file-status');
  status.textContent = message;
  status.hidden = !message;
}

export function resetBytesUI() {
  customLimitSelected = false;
  input('limit').value = '';
  input('limit').removeAttribute('aria-invalid');
  input('file').value = '';
  get('limit-error').textContent = '';
  get('limit-error').hidden = true;
  get('limit-status').hidden = true;
  setBytesFileStatus('');
}

export function syncLimitPresets(limitRaw: string) {
  const trimmed = limitRaw.trim();
  let matched = '';
  if (trimmed) {
    try {
      const value = exact(trimmed).full(false);
      if (limitPresetValues.includes(value)) matched = value;
    } catch {
      // Invalid text stays in custom mode visually.
    }
  }
  if (matched) customLimitSelected = false;
  const isCustom = customLimitSelected || (!!trimmed && !matched);
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-limit-preset]')) {
    const key = btn.dataset.limitPreset!;
    btn.setAttribute('aria-pressed', String(key === 'custom' ? isCustom : key === matched && !customLimitSelected));
  }
}

export function renderBytes(v: Values, answer?: Answer) {
  const reverse = v.direction === 'reverse';
  const extras = get('bytes-extras');
  extras.hidden = reverse;
  get('units').hidden = !answer || reverse;
  input('places').closest('label')!.hidden = reverse;

  if (answer && !reverse) {
    const size = exact(v.amount);
    const count = size.floor();
    get('detail').textContent =
      count.toLocaleString('en-GB') + (count === 1n ? ' byte' : ' bytes');
    get('breakdown').textContent = bytesUnitsText(v);
  } else if (answer && reverse) {
    get('detail').textContent = answer.detail;
    get('breakdown').textContent = '';
  } else {
    get('detail').textContent = '';
    get('breakdown').textContent = '';
  }

  // Upload limit checker (forward mode only)
  const limitInput = input('limit');
  const limitError = get('limit-error');
  const limitStatus = get('limit-status');
  const limitRaw = (v.limit ?? '').trim();
  syncLimitPresets(limitRaw);
  limitInput.removeAttribute('aria-invalid');
  limitError.textContent = '';
  limitError.hidden = true;
  limitStatus.hidden = true;
  if (!reverse && limitRaw) {
    try {
      const summary = limitSummary(
        answer ? exact(v.amount).floor() : 0n,
        limitRaw,
      );
      if (answer) {
        limitStatus.hidden = false;
        limitStatus.dataset.state = summary.state;
        const bar = get('limit-bar');
        const fill = get('limit-fill');
        fill.style.width = summary.fill + '%';
        bar.setAttribute('aria-valuenow', String(Math.round(summary.fill)));
        bar.setAttribute('aria-valuetext', summary.percent + ' used');
        get('limit-headline').textContent = summary.headline;
        get('limit-subline').textContent = summary.subline;
      }
    } catch (e) {
      limitInput.setAttribute('aria-invalid', 'true');
      limitError.textContent = (e as Error).message;
      limitError.hidden = false;
    }
  }

  // Dynamic conversion chart
  const title = bytesChartTitle(reverse);
  get('chart-link').textContent = title + ' ↓';
  get('caption-0').textContent = title;
  const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
  const chartKey = reverse ? 'reverse' : 'forward';
  if (table.dataset.chart !== chartKey) {
    const grid = bytesChart(reverse);
    table.dataset.chart = chartKey;
    const headRow = table.tHead!.rows[0];
    headRow.replaceChildren();
    for (const h of grid.headers) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = h;
      headRow.append(th);
    }
    const body = table.tBodies[0];
    body.replaceChildren();
    for (const [first, ...rest] of grid.rows) {
      const row = body.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = first;
      row.append(th);
      for (const cell of rest) {
        const td = document.createElement('td');
        td.textContent = cell;
        row.append(td);
      }
    }
  }
  for (const row of table.tBodies[0].rows) {
    const label = row.cells[0].textContent;
    if (answer && label === answer.key) row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  }
}

export function bindBytesEvents(onFileSize: (size: number, multiple: boolean) => void) {
  const limitInput = input('limit');
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-limit-preset]')) {
    btn.onclick = () => {
      const key = btn.dataset.limitPreset!;
      if (key === 'custom') {
        customLimitSelected = true;
        if (limitPresetValues.includes(limitInput.value.trim())) {
          limitInput.value = '';
          limitInput.dispatchEvent(new Event('input', { bubbles: true }));
        } else {
          syncLimitPresets(limitInput.value);
        }
        limitInput.focus();
        return;
      }
      customLimitSelected = false;
      limitInput.value = key;
      limitInput.dispatchEvent(new Event('input', { bubbles: true }));
    };
  }
  const zone = get('drop-zone');
  let depth = 0;
  zone.addEventListener('dragenter', (e) => {
    e.preventDefault();
    depth++;
    zone.dataset.dragging = 'true';
  });
  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.dataset.dragging = 'true';
  });
  zone.addEventListener('dragleave', () => {
    depth = Math.max(0, depth - 1);
    if (!depth) delete zone.dataset.dragging;
  });
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    depth = 0;
    delete zone.dataset.dragging;
    const files = e.dataTransfer?.files;
    if (!files || !files.length) return;
    // Read only the first file's byte size. Do not read contents or metadata.
    onFileSize(files[0].size, files.length > 1);
  });
}
