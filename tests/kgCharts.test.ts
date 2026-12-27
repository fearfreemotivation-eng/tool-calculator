import { expect, it } from 'vitest';
import { poundsReading, poundsTable } from '../src/lib/pounds';
import { weight, weightRanges, weightTable } from '../src/lib/weight';
import { initialEntry } from '../src/lib/readings';
import { kgPerLb, lbPerStone } from '../src/lib/convert';

it('uses the exact British weight definitions', () => {
  expect(lbPerStone).toBe(14);
  expect(kgPerLb).toBe(0.45359237);
  expect(kgPerLb * lbPerStone).toBeCloseTo(6.35029318, 12);
});

for (const mode of ['kg', 'lb', 'st']) {
  it('covers every ' + mode + ' range without gaps or duplicated rows', () => {
    const rows = weightRanges(mode).flatMap(r => weightTable(mode, r.first).rows);
    expect(rows.length).toBe(mode === 'kg' ? 200 : mode === 'lb' ? 449 : 33 * 14);
    rows.forEach(([key, value], i) => {
      if (mode === 'st') {
        expect(key).toBe(Math.floor(i / 14) + ' st ' + i % 14 + ' lb');
        expect(+value).toBe(Number((i * 0.45359237).toFixed(2)));
      } else {
        expect(+key).toBe(i + 1);
        const hundredths = Math.round((i + 1) * 100 / (mode === 'kg' ? 0.45359237 : 1));
        expect(value).toBe(Math.floor(hundredths / 1400) + ' st ' +
          ((hundredths % 1400) / 100).toFixed(2) + ' lb');
      }
    });
  });
}

it('carries rounded pounds and never displays a remainder of 14', () => {
  for (let places = 0; places <= 3; places++) {
    const entry = { ...initialEntry('weight'), places, mode: 'lb' };
    expect(weight({ ...entry, raw: String(14 - 0.49 / 10 ** places) }).main).toBe('1 st 0 lb');
    expect(weight({ ...entry, raw: String(14 - 0.51 / 10 ** places) }).main)
      .toBe('0 st ' + (14 - 1 / 10 ** places).toFixed(places) + ' lb');
    for (const r of weightRanges('kg')) {
      for (const [, value] of weightTable('kg', r.first, places).rows)
        expect(value).not.toMatch(/st 14(?:\.0+)? lb/);
    }
  }
});

it('uses six places for reference pounds in both directions', () => {
  for (const reverse of [true, false]) {
    for (const [key, result] of poundsTable(reverse).rows) {
      // Round in millionths. The 150 lb row is exactly halfway between two values.
      const millionths = reverse ? +key * 45359237 / 100 : +key * 1e14 / 45359237;
      expect(+result).toBe(Math.round(millionths) / 1e6);
    }
  }
});

it('keeps swapped display precision separate from the original weight', () => {
  const original = '0.2000000123456789';
  for (let d = 0; d <= 10; d++) {
    const places = String(d);
    const forward = poundsReading({amount:original, places});
    const reverse = poundsReading({...forward.swap, places}, original);
    expect(reverse.generated).toBe(forward.swap.amount);
    const expected = d === 0 ? '0.2' : String(Number(Number(original).toFixed(d)));
    expect(reverse.main).toBe(expected + ' kg');
    expect(Number(forward.swap.amount)).toBeGreaterThan(0);
    expect(Number(poundsReading({amount:'0.000000000000001', places}).swap.amount)).toBeGreaterThan(0);
  }
  const forward = poundsReading({amount:'0.2', places:'6'});
  expect(forward.swap.amount).toBe('0.440925');
  expect(forward.detail.split('\n')[0]).toBe('200 g · 7.05 oz');
  expect(poundsReading({...forward.swap, places:'10'}, '0.2').main).toBe('0.2 kg');
  expect(poundsReading({...forward.swap, amount:'10', places:'8'}).main).toBe('4.5359237 kg');
  expect(poundsReading({amount:'100', direction:'reverse', places:'8'}).main).toBe('45.359237 kg');
  expect(poundsReading({amount:'0', places:'6'}).main).toBe('0 lb');
});
