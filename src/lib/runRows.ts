export function setupRows(root: HTMLFieldSetElement) {
  const list = root.querySelector('#pieces')!;
  const template = root.querySelector<HTMLTemplateElement>('#piece')!;
  let count = 0;
  for (const type of ['run', 'opening']) {
    const add = root.querySelector<HTMLButtonElement>('#add-' + type)!;
    add.onclick = () => {
      if (!list.children.length) count = 0;
      const row = template.content.firstElementChild!.cloneNode(true) as HTMLElement;
      const name = type === 'run' ? 'Extra length' : 'Gap to subtract';
      const key = type + ++count;
      row.dataset.type = type;
      row.dataset.key = key;
      row.querySelector('strong')!.textContent = name;
      for (const field of row.querySelectorAll<HTMLElement>('[data-key]')) {
        field.id = key + field.dataset.key;
      }
      const unitSel = row.querySelector<HTMLSelectElement>('[data-key="Unit"]')!;
      const inWrap = row.querySelector<HTMLElement>('[data-in-wrap]')!;
      unitSel.addEventListener('change', () => {
        inWrap.hidden = unitSel.value !== 'ftin';
      });
      const remove = row.querySelector('button')!;
      remove.setAttribute('aria-label', 'Remove ' + name.toLowerCase());
      remove.onclick = () => {
        row.remove();
        add.focus();
        root.querySelector('input')!.dispatchEvent(new Event('input', { bubbles: true }));
      };
      list.append(row);
      const length = row.querySelector('input')!;
      length.focus();
      // Do NOT emit an error on a newly added blank row — blank optional rows are ignored.
    };
  }
}
