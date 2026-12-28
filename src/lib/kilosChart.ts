import { kilos, type kilosReading } from './kilos';
import { weightRanges, weightTable } from './weight';
import { updateMassChart } from './massChart';
import { lbPerStone } from './convert';
import type { Values } from './toolForm';

export function setupKilosChart() {
  const view = document.querySelector<HTMLSelectElement>('#stone-view')!;
  const band = document.querySelector<HTMLSelectElement>('#stone-band')!;
  const label = document.getElementById('stone-band-label')!;
  const description = document.querySelector<HTMLElement>('#caption-0 + p')!;
  view.disabled = false;
  function render(
    v: Values,
    answer?: ReturnType<typeof kilosReading>,
    follow = true,
  ) {
    const reverse = v.mode === 'kg';
    const rangeMode = reverse ? 'kg' : 'st';
    const places = Number(v.places);
    const position = answer
      ? Number(answer.mass.over(lbPerStone).floor())
      : NaN;
    const kgKey = Number(answer?.key);
    const firstChange = band.dataset.mode !== rangeMode;
    const ranges = weightRanges(rangeMode).filter(
      (r) => reverse || r.first <= 25,
    );
    if (firstChange) {
      band.dataset.mode = rangeMode;
      band.replaceChildren(
        ...ranges.map((r) => new Option(r.label, String(r.first))),
      );
      label.textContent = reverse ? 'Kilogram range' : 'Whole stones';
    }
    if (follow || firstChange) {
      const active = ranges.find((r) =>
        reverse
          ? Math.floor(kgKey) >= r.first && Math.floor(kgKey) <= r.last
          : r.first === position,
      );
      if (active) band.value = String(active.first);
      if (
        !reverse &&
        active &&
        answer &&
        !kilos.table.rows.some(([key]) => key === answer.key)
      )
        view.value = 'st';
    }
    const all = !reverse && view.value === 'all';
    view.closest('label')!.hidden = reverse;
    band.closest('label')!.hidden = all;
    const first = Number(band.value);
    const grid = all ? kilos.table : weightTable(rangeMode, first, places);
    const title = reverse
      ? 'Kg to stone and pounds conversion chart'
      : all
        ? 'Stone to kg conversion chart'
        : 'Stone and pounds to kg conversion chart';
    const match = grid.rows.findIndex(([key]) => key === answer?.key);
    description.textContent = all
      ? 'Kilograms are rounded to two decimal places.'
      : (reverse ? 'Pounds' : 'Kilograms') +
        ' rounded to ' +
        places +
        ' decimal ' +
        (places === 1 ? 'place.' : 'places.');
    updateMassChart(title, grid, match, first + ':' + places);
    // Keep the forward jump label consistent in both stone views.
    document.getElementById('chart-link')!.textContent =
      (reverse ? title : 'Stone to kg conversion chart') + ' ↓';
    view.onchange = () => render(v, answer, false);
    band.onchange = () => render(v, answer, false);
  }
  return {
    render,
    reset() {
      view.value = 'all';
      band.dataset.mode = '';
    },
  };
}
