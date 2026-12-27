type Grid = { headers: string[]; rows: string[][] };

// Keep the same labelled table and focus target while changing its contents.
export function updateMassChart(title: string, grid: Grid, match: number, range = '') {
  const heading = document.querySelector<HTMLElement>('#caption-0')!;
  const link = document.querySelector<HTMLAnchorElement>('#chart-link')!;
  const table = document.querySelector<HTMLTableElement>('.reference-frame table')!;
  const section = heading.parentElement!;
  if (heading.textContent !== title) {
    heading.textContent = title;
    link.textContent = title.replace('Conversion Chart', 'conversion chart') + ' ↓';
    section.id = title.toLowerCase().replaceAll(' ', '-');
    link.setAttribute('href', '#' + section.id);
  }
  const body = table.tBodies[0];
  const chart = title + range;
  if (table.dataset.chart !== chart) {
    table.dataset.chart = chart;
    grid.headers.forEach((label, i) => table.tHead!.rows[0].cells[i].textContent = label);
    body.replaceChildren();
    for (const [key, value] of grid.rows) {
      const row = body.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = key;
      row.append(th);
      row.insertCell().textContent = value;
    }
  }
  Array.from(body.rows).forEach((row, i) => {
    if (i === match) row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  });
}
