import {
  gramIntro,
  gramSize,
  gramTable,
  gramPresets,
  type gramReading,
} from './gramCups';
import { cupPresets } from './cupMeasures';
import { drawCups } from './cupClient';
import { updateMassChart } from './massChart';
import type { Values } from './toolForm';
const get = (id: string) => document.getElementById(id)!;
export function renderGramCups(
  v: Values,
  answer?: ReturnType<typeof gramReading>,
) {
  const reverse = v.direction === 'reverse';
  const presets = reverse ? cupPresets : gramPresets.map(String);
  get('presets')
    .querySelectorAll('button')
    .forEach((b, i) => {
      const raw = presets[i];
      b.textContent = raw;
      b.dataset.preset = raw;
      b.setAttribute(
        'aria-label',
        raw + (reverse ? (raw === '2' ? ' cups' : ' cup') : ' g'),
      );
      b.setAttribute('aria-pressed', String(answer?.key === raw));
    });
  for (const button of document.querySelectorAll<HTMLElement>(
    '[data-ingredient]',
  ))
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.ingredient === v.ingredient),
    );
  get('cup-options').hidden = !answer;
  if (answer) drawCups(answer, 'g');
  let size = answer?.size;
  if (!size)
    try {
      size = gramSize(v);
    } catch {
      /* Invalid custom cup. */
    }
  const grid = gramTable(reverse, size);
  const title = reverse
    ? 'Cups to grams conversion chart'
    : 'Grams to cups conversion chart';
  updateMassChart(
    title,
    grid,
    grid.rows.findIndex((r) => r[0] === answer?.key),
    size?.full(false) ?? 'invalid',
  );
  document.querySelector('#caption-0 + p')!.textContent = gramIntro(v, size);
}
