import { expect, it } from 'vitest';
import { area, materialCost, shapeTable, working } from '../src/lib/area';
import { initialEntry } from '../src/lib/readings';
import type { Entry } from '../src/lib/measure';

const calculate = (changes: Partial<Entry> = {}) => area({ ...initialEntry('area'), ...changes });

it('keeps one-piece references distinct even when areas coincide', () => {
  expect(shapeTable('circle').rows).toEqual([
    ['2', '3.14', '0.02182'], ['4', '12.57', '0.08727'], ['6', '28.27', '0.19635'],
    ['8', '50.27', '0.34907'], ['10', '78.54', '0.54542'], ['12', '113.1', '0.7854'],
    ['24', '452.39', '3.14159'],
  ]);
  expect(shapeTable('triangle').rows).toEqual([
    ['3 × 4', '6', '0.04167'], ['4 × 3', '6', '0.04167'], ['6 × 4', '12', '0.08333'],
    ['8 × 6', '24', '0.16667'], ['10 × 8', '40', '0.27778'], ['12 × 6', '36', '0.25'],
    ['24 × 12', '144', '1'],
  ]);
  expect(calculate({ mode:'triangle', raw:'4', extra:'3', quantity:'5' }))
    .toMatchObject({piece:6, total:30, key:'4 × 3'});
  expect(calculate({ mode:'triangle', raw:'2', extra:'6' }).key).toBeUndefined();
});

it.each([
  ['3', '4', 12], ['2.5', '4', 10], ['12', '8', 96], ['12', '12', 144],
  ['24', '12', 288],
] as const)('calculates %s by %s inches', (raw, extra, expected) => {
  expect(calculate({raw, extra}).total).toBe(expected);
});

it.each([['12','in'],['1','ft'],['0.3333333333333333','yd'],['304.8','mm'],['30.48','cm'],['0.3048','m']])(
  'normalises %s %s before matching the chart', (raw, unit) => {
    const r = calculate({raw, unit, second:'cm', extra:'30.48'});
    expect(r.total).toBeCloseTo(144, 10);
    expect(r.feet).toBeCloseTo(1, 12);
    expect(r.key).toBe('12 × 12');
  });

it('keeps area and cost unrounded through the quantity step', () => {
  const single = calculate();
  expect(single.cm).toBeCloseTo(1858.0608, 10);
  expect(single.metres).toBeCloseTo(0.18580608, 12);
  expect(single.secondary).toBe('');
  expect(single.detail).toBe('2 ft² · 1,858.06 cm²');
  const batch = calculate({quantity:'3'});
  expect(batch).toMatchObject({total:864, feet:6, secondary:'288 in² per piece × 3', detail:'6 ft² · 5,574.18 cm²'});
  expect(batch.cm).toBeCloseTo(5574.1824, 10);
  expect(batch.metres).toBeCloseTo(0.55741824, 12);
  expect(working(batch).map(step => step[1])).toEqual(['24 × 12 = 288 in²','288 × 3 = 864 in²','864 ÷ 144 = 6 ft²']);
  expect(materialCost(batch,'5','ft²')?.calculation).toBe('6 ft² × £5 = £30.00');
  expect(materialCost(batch,'0.10','in²')?.estimate).toBe('£86.40');
  expect(materialCost(batch,'20','m²')?.estimate).toBe('£11.15');
  expect(materialCost(batch,'0','ft²')?.estimate).toBe('£0.00');
  expect(materialCost(batch,' ','ft²')).toBeUndefined();
  for (const rate of ['-1','bad','1,2','Infinity','9'.repeat(308)])
    expect(() => materialCost(batch,rate,'in²')).toThrow();
});

it('uses the diameter and carries full pi precision through pricing', () => {
  const r = calculate({ mode:'circle', raw:'4', quantity:'3', extra:'' });
  expect(r.piece).toBeCloseTo(12.566370614359172, 12);
  expect(r.total).toBeCloseTo(37.69911184307752, 12);
  expect(r.main).toBe('37.7 in²');
  expect(materialCost(r,'100','in²')?.estimate).toBe('£3,769.91');
  expect(working(r)[0][1]).toBe('4 ÷ 2 = 2 in');
  expect(working(r)[2][1]).toContain('≈ 37.7 in²');
  expect(calculate({mode:'circle',raw:'12'}).total).toBeCloseTo(113.097335529233, 10);
});

it('preserves small non-zero areas and rejects overflow and invalid quantities', () => {
  expect(calculate({ raw:'0.00001',extra:'0.00001' }).main).toBe('0.0000000001 in²');
  expect(calculate({raw:'1000000',extra:'10'}).main).toBe('10,000,000 in²');
  for (const quantity of ['','1.25','0','-1','bad','9007199254740992'])
    expect(() => calculate({quantity})).toThrow();
  expect(() => calculate({raw:'9'.repeat(200),extra:'9'.repeat(200)})).toThrow();
});
