import { it, expect } from 'vitest';
import { kilosReading } from '../src/lib/kilos';
import { weight, weightTable, weightRanges } from '../src/lib/weight';
import { initialEntry } from '../src/lib/readings';
import { matchesTemperature } from '../src/lib/heat';
import { temperature } from '../src/lib/convert';

it.each([
  ['70', '11', '0.32'],
  ['80', '12', '8.37'],
  ['66.67807839', '10', '7'],
  ['63.5029318', '10', '0'],
])('formats %s kg on swap', (raw, stone, left) => {
  const entry = { ...initialEntry('weight'), raw };
  const result = weight(entry);
  expect(result.swap).toEqual({ mode: 'st', raw: stone, extra: left });
  expect(weight({ ...entry, ...result.swap }, result.mass).main).toBe(
    Number(Number(raw).toFixed(2)) + ' kg',
  );
});
it('preserves exact mass while editing generated precision, including tiny weights', () => {
  for (let d = 0; d <= 4; d++) {
    const v = { amount: '10', mode: 'mixed', lb: '7', places: String(d) };
    const r = kilosReading(v);
    expect(r.swap.amount).toBe((66.67807839).toFixed(d));
    expect(kilosReading({ ...v, ...r.swap }, r.mass).main).toBe('10 st 7 lb');
    expect(
      kilosReading({ ...v, amount: '0', lb: '0.000000001' }).swap.amount,
    ).not.toMatch(/^0(\.0*)?$/);
    expect(
      weight({
        ...initialEntry('weight'),
        mode: 'lb',
        raw: String(14 - 0.49 / 10 ** d),
        places: d,
      }).swap,
    ).toEqual({ mode: 'st', raw: '1', extra: '0' });
    const tiny = weight({
      ...initialEntry('weight'),
      raw: '0.000000001',
      places: d,
    });
    expect(+tiny.swap.extra!).toBeGreaterThan(0);
    expect(
      weight({ ...initialEntry('weight'), raw: '-0', places: d }).main,
    ).toBe('0 st 0 lb');
  }
  expect(
    kilosReading({ amount: '10', mode: 'mixed', lb: '', places: '2' }).swap
      .amount,
  ).toBe('63.50');
});
it('independently checks every stone band and reverse kilogram row at every precision', () => {
  for (let d = 0; d <= 4; d++) {
    const scale = 10 ** d;
    for (let st = 0; st <= 25; st++) {
      const rows = weightTable('st', st, d).rows;
      expect(rows).toHaveLength(14);
      rows.forEach(([key, value], p) => {
        expect(key).toBe(st + ' st ' + p + ' lb');
        expect(+value).toBe(
          Math.floor(
            ((st * 14 + p) * 45359237 * scale + 50000000) / 100000000,
          ) / scale,
        );
      });
    }
    const rows = weightRanges('kg').flatMap(
      (r) => weightTable('kg', r.first, d).rows,
    );
    expect(rows).toHaveLength(200);
    rows.forEach(([key, value], i) => {
      const units = Math.floor(
        ((i + 1) * 100000000 * scale + 45359237 / 2) / 45359237,
      );
      expect(+key).toBe(i + 1);
      expect(value).toBe(
        Math.floor(units / (14 * scale)) +
          ' st ' +
          ((units % (14 * scale)) / scale).toFixed(d) +
          ' lb',
      );
    });
  }
});
it.each([
  [-459.67, 0],
  [-40, 233.15],
  [32, 273.15],
  [68, 293.15],
  [212, 373.15],
])('matches %s F on both exact chart axes', (f, k) => {
  expect(matchesTemperature(temperature(f).k, k, true, String(f))).toBe(true);
  expect(matchesTemperature(temperature(k, true).f, f, false, String(k))).toBe(
    true,
  );
  expect(matchesTemperature(k + 1e-9, k, true)).toBe(false);
  expect(matchesTemperature(k, k, true, String(f + 1e-9))).toBe(false);
});
