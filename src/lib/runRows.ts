export function setupRows(root: HTMLFieldSetElement) {
  const list = root.querySelector('#pieces')!;
  const template = root.querySelector<HTMLTemplateElement>('#piece')!;
  let count = 0;
  for (const type of ['run', 'opening']) {
    const add = root.querySelector<HTMLButtonElement>('#add-' + type)!;
    add.onclick = () => {
      const row = template.content.firstElementChild!.cloneNode(
        true,
      ) as HTMLElement;
      const name = type === 'run' ? 'Run' : 'Opening to subtract';
      const key = type + ++count;
      row.querySelector('strong')!.textContent = name;
      for (const field of row.querySelectorAll<HTMLElement>('[data-key]'))
        field.id = key + field.dataset.key;
      const remove = row.querySelector('button')!;
      remove.setAttribute('aria-label', 'Remove ' + name.toLowerCase());
      remove.onclick = () => {
        row.remove();
        add.focus();
        root
          .querySelector('input')!
          .dispatchEvent(new Event('input', { bubbles: true }));
      };
      list.append(row);
      const length = row.querySelector('input')!;
      length.focus();
      length.dispatchEvent(new Event('input', { bubbles: true }));
    };
  }
}
