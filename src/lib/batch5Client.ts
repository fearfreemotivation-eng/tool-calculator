import type { ToolForm, Values } from './toolForm';
const get = (key: string) => document.getElementById(key)!;
export function updateFields(
  id: string,
  v: Values,
  form: ToolForm,
  _valid: boolean,
) {
  const reverse = v.direction === 'reverse';
  let label = form.rows.flat().find((f) => f.id === 'amount')!.label;
  let help = form.helper;
  if (id === 'gramCups' || id === 'mlCups') {
    if (reverse) {
      label = 'Cups';
      help = 'Enter a decimal or a fraction such as 1/3.';
    }
    (get('amount') as HTMLInputElement).inputMode=reverse?'text':'decimal';
  } else return;
  get('amount-label').textContent = label;
  get('amount-help').textContent = help;
}
