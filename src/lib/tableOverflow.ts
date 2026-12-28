const box = document.querySelectorAll('table');
function overflow(table: HTMLTableElement) {
  const frame = table.parentElement!;
  const scrolls = frame.scrollWidth > frame.clientWidth && !table.hidden;
  const hint = frame.previousElementSibling as HTMLElement | null;
  if (hint && /^Scroll\b/i.test(hint.textContent?.trim() ?? ''))
    hint.hidden = !scrolls;
  if (scrolls) {
    frame.tabIndex = 0;
    frame.setAttribute('role', 'region');
    frame.setAttribute(
      'aria-labelledby',
      table.getAttribute('aria-labelledby')!,
    );
  } else
    for (const name of ['tabindex', 'role', 'aria-labelledby'])
      frame.removeAttribute(name);
}
box.forEach((table) => {
  const observer = new ResizeObserver(() => overflow(table));
  observer.observe(table.parentElement!);
  observer.observe(table);
});
document.fonts.ready.then(() => box.forEach(overflow));

export {};
