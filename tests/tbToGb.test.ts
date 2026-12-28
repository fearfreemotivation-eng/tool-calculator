import { expect, test } from 'vitest';
import {
  estimateCapacity,
  tbToGb,
  tbToGbCalculation,
  tbToGbChart,
  tbToGbChartTitle,
  tbToGbPresets,
  tbToGbUnitsText,
} from '../src/lib/tbToGb.ts';

test('tbToGb decimal conversions match independent expectations', () => {
  const cases: [string, string][] = [
    ['0', '0 GB'],
    ['0.001', '1 GB'],
    ['0.1', '100 GB'],
    ['0.25', '250 GB'],
    ['0.5', '500 GB'],
    ['1', '1,000 GB'],
    ['1.024', '1,024 GB'],
    ['2', '2,000 GB'],
    ['2.5', '2,500 GB'],
    ['4', '4,000 GB'],
    ['8', '8,000 GB'],
    ['100', '100,000 GB'],
  ];
  for (const [amount, expected] of cases) {
    const out = tbToGb.calculate({ mode: 'decimal', direction: 'forward', amount }, 0);
    expect(out.main, `decimal ${amount} TB`).toBe(expected);
  }
});

test('tbToGb binary conversions match independent expectations', () => {
  const cases: [string, string][] = [
    ['0.5', '512 GiB'],
    ['1', '1,024 GiB'],
    ['2', '2,048 GiB'],
    ['4', '4,096 GiB'],
  ];
  for (const [amount, expected] of cases) {
    const out = tbToGb.calculate({ mode: 'binary', direction: 'forward', amount }, 0);
    expect(out.main, `binary ${amount} TiB`).toBe(expected);
  }
});

test('tbToGb cross-unit secondary breakdown for 1 TB', () => {
  const text = tbToGbUnitsText({ mode: 'decimal', direction: 'forward', amount: '1' });
  expect(text).toMatch(/1,000,000 MB/);
  expect(text).toMatch(/1,000,000,000 KB/);
  expect(text).toMatch(/1,000,000,000,000 bytes/);
  expect(text).toMatch(/Approximately 931\.32 GiB/);
  expect(text).toMatch(/Approximately 0\.9095 TiB/);
});

test('tbToGb dynamic calculation steps cover all 4 directions', () => {
  const tb = tbToGbCalculation({ mode: 'decimal', direction: 'forward', amount: '2.5' });
  expect(tb.formula).toBe('GB = TB × 1,000');
  expect(tb.equation).toBe('2.5 × 1,000 = 2,500');
  expect(tb.result).toBe('2.5 TB = 2,500 GB');

  const gb = tbToGbCalculation({ mode: 'decimal', direction: 'reverse', amount: '512' });
  expect(gb.formula).toBe('TB = GB ÷ 1,000');
  expect(gb.equation).toBe('512 ÷ 1,000 = 0.512');
  expect(gb.result).toBe('512 GB = 0.512 TB');

  const tib = tbToGbCalculation({ mode: 'binary', direction: 'forward', amount: '2' });
  expect(tib.formula).toBe('GiB = TiB × 1,024');
  expect(tib.equation).toBe('2 × 1,024 = 2,048');

  const gib = tbToGbCalculation({ mode: 'binary', direction: 'reverse', amount: '1024' });
  expect(gib.formula).toBe('TiB = GiB ÷ 1,024');
  expect(gib.equation).toBe('1,024 ÷ 1,024 = 1');
});

test('tbToGb storage capacity estimator handles presets, remainders, mixed units, and edge cases', () => {
  const oneTb = { mode: 'decimal', direction: 'forward', amount: '1' };
  expect(estimateCapacity(oneTb, '4', 'MB').countText).toBe('250,000 complete files');
  expect(estimateCapacity(oneTb, '5', 'MB').countText).toBe('200,000 complete files');
  expect(estimateCapacity(oneTb, '2', 'MB').countText).toBe('500,000 complete files');
  expect(estimateCapacity(oneTb, '4', 'GB').countText).toBe('250 complete files');
  expect(estimateCapacity(oneTb, '20', 'GB').countText).toBe('50 complete files');
  expect(estimateCapacity(oneTb, '100', 'GB').countText).toBe('10 complete files');

  const twoTb = { mode: 'decimal', direction: 'forward', amount: '2' };
  const exactCase = estimateCapacity(twoTb, '8', 'GB');
  expect(exactCase.heading).toBe('How much can 2 TB store?');
  expect(exactCase.countText).toBe('250 complete files');
  expect(exactCase.remainingText).toBe('');
  expect(exactCase.equation).toBe('2,000 GB ÷ 8 GB = 250 files');

  const remCase = estimateCapacity(oneTb, '3', 'GB');
  expect(remCase.countText).toBe('333 complete files');
  expect(remCase.remainingText).toBe('1 GB remaining');
  expect(remCase.equation).toBe('1,000 GB ÷ 3 GB = 333 files (rounded down)');

  // Mixed binary storage vs decimal file size: 1 TiB = 1,099,511,627,776 bytes
  const mixed = estimateCapacity({ mode: 'binary', direction: 'forward', amount: '1' }, '4', 'GB');
  expect(mixed.countText).toBe('274 complete files');
  expect(mixed.remainingText).toMatch(/remaining$/);

  // Zero storage
  const zero = estimateCapacity({ mode: 'decimal', direction: 'forward', amount: '0' }, '4', 'MB');
  expect(zero.countText).toBe('0 files');
  expect(zero.remainingText).toBe('');

  // File larger than storage
  const tooBig = estimateCapacity({ mode: 'decimal', direction: 'forward', amount: '0.001' }, '2', 'GB');
  expect(tooBig.countText).toMatch(/^0 complete files/);

  // Invalid / zero / negative file sizes
  for (const bad of ['', ' ', '0', '-4', 'abc']) {
    expect(() => estimateCapacity(oneTb, bad, 'GB')).toThrow(/valid average file size/);
  }
});

test('tbToGb presets cover both modes and directions', () => {
  expect(tbToGbPresets('decimal', false).map(([label]) => label)).toEqual([
    '0.5 TB', '1 TB', '2 TB', '4 TB', '8 TB', '16 TB',
  ]);
  expect(tbToGbPresets('decimal', true).map(([label]) => label)).toEqual([
    '64 GB', '128 GB', '256 GB', '512 GB', '1,000 GB', '1,024 GB',
  ]);
  expect(tbToGbPresets('binary', false).map(([label]) => label)).toEqual([
    '0.5 TiB', '1 TiB', '2 TiB', '4 TiB', '8 TiB', '16 TiB',
  ]);
  expect(tbToGbPresets('binary', true).map(([label]) => label)).toEqual([
    '64 GiB', '128 GiB', '256 GiB', '512 GiB', '1,000 GiB', '1,024 GiB',
  ]);
});

test('tbToGb 4-state charts verify all 60 rows independently', () => {
  expect(tbToGbChartTitle('decimal', false)).toBe('TB to GB conversion chart');
  expect(tbToGbChartTitle('decimal', true)).toBe('GB to TB conversion chart');
  expect(tbToGbChartTitle('binary', false)).toBe('TiB to GiB conversion chart');
  expect(tbToGbChartTitle('binary', true)).toBe('GiB to TiB conversion chart');

  // All 15 decimal forward rows (TB -> GB)
  const expectedDecFwd = [
    ['0.1 TB', '100 GB'],
    ['0.25 TB', '250 GB'],
    ['0.5 TB', '500 GB'],
    ['1 TB', '1,000 GB'],
    ['1.5 TB', '1,500 GB'],
    ['2 TB', '2,000 GB'],
    ['3 TB', '3,000 GB'],
    ['4 TB', '4,000 GB'],
    ['5 TB', '5,000 GB'],
    ['8 TB', '8,000 GB'],
    ['10 TB', '10,000 GB'],
    ['12 TB', '12,000 GB'],
    ['16 TB', '16,000 GB'],
    ['32 TB', '32,000 GB'],
    ['100 TB', '100,000 GB'],
  ];
  expect(tbToGbChart('decimal', false).rows).toEqual(expectedDecFwd);

  // All 15 decimal reverse rows (GB -> TB)
  const revInputs = [0.25, 1, 10, 32, 64, 128, 256, 500, 512, 750, 1000, 1024, 2000, 4000, 8000];
  const decRev = tbToGbChart('decimal', true).rows;
  expect(decRev.length).toBe(15);
  for (let i = 0; i < revInputs.length; i++) {
    const n = revInputs[i];
    expect(decRev[i][0]).toBe(`${n.toLocaleString('en-GB')} GB`);
    expect(Number(decRev[i][1].replaceAll(',', '').replace(' TB', ''))).toBe(n / 1000);
  }

  // All 15 binary forward rows (TiB -> GiB)
  const fwdInputs = [0.1, 0.25, 0.5, 1, 1.5, 2, 3, 4, 5, 8, 10, 12, 16, 32, 100];
  const binFwd = tbToGbChart('binary', false).rows;
  expect(binFwd.length).toBe(15);
  for (let i = 0; i < fwdInputs.length; i++) {
    const n = fwdInputs[i];
    expect(binFwd[i][0]).toBe(`${n} TiB`);
    expect(Number(binFwd[i][1].replaceAll(',', '').replace(' GiB', ''))).toBe(n * 1024);
  }

  // All 15 binary reverse rows (GiB -> TiB)
  const binRev = tbToGbChart('binary', true).rows;
  expect(binRev.length).toBe(15);
  for (let i = 0; i < revInputs.length; i++) {
    const n = revInputs[i];
    expect(binRev[i][0]).toBe(`${n.toLocaleString('en-GB')} GiB`);
    const got = Number(binRev[i][1].replaceAll(',', '').replace(' TiB', ''));
    const exp = Number((n / 1024).toFixed(7));
    expect(got, `binary reverse ${n} GiB`).toBe(exp);
  }
});

test('tbToGb survives 20 consecutive swaps without precision drift', () => {
  for (const mode of ['decimal', 'binary']) {
    let v = { mode, direction: 'forward', amount: '2.5' };
    for (let i = 0; i < 20; i++) {
      const out = tbToGb.calculate(v, 0);
      v = { ...v, ...out.swap };
    }
    expect(v.direction).toBe('forward');
    expect(v.amount).toBe('2.5');
    expect(tbToGb.calculate(v, 0).main).toBe(mode === 'decimal' ? '2,500 GB' : '2,560 GiB');
  }
});

test('tbToGb rejects invalid inputs', () => {
  for (const bad of ['', ' ', '-1', 'oops', '1,2']) {
    expect(() => tbToGb.calculate({ mode: 'decimal', direction: 'forward', amount: bad }, 0)).toThrow();
  }
});
