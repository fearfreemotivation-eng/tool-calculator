import { expect, it } from 'vitest';
import {height, heightInches, heightFields, heightChart, heightRanges} from '../src/lib/height';

const read = (raw:string, mode='cm', extra='') => height({raw, mode, extra});

it('separates rounded input text from the height used for swaps and matching', () => {
  const initial = read('178');
  expect(initial).toMatchObject({
    main:'5 ft 10.08 in', secondary:'Approximately 5′10″', detail:'70.08 in · 1.78 m',
    swap:{mode:'pair',raw:'5',extra:'10.08'},
  });
  const reverse = height(initial.swap,initial.inches);
  expect(reverse.main).toBe('178 cm');
  expect(reverse.key).not.toBe('70');
  expect(height(initial.swap).main).toBe('178.003 cm');
  expect(read('5','pair','10')).toMatchObject({main:'177.8 cm',detail:'1.778 m · 70 in',key:'70'});
  expect(read('5.10','ft').detail).toContain('155.448 cm');
  expect(read('170').main).toBe('5 ft 6.93 in');
  expect(read('182.879').main).toBe('6 ft 0 in');
  expect(read('182.879').secondary).toBe('Approximately 6′0″');
  expect(read('70','in').detail).toContain('177.8 cm');
  expect(read('0.000001').main).not.toBe('0 ft 0 in');
  expect(read('0','pair','0.000001').main).not.toBe('0 cm');
});

it('normalises extra inches without dropping fractional digits', () => {
  for (const [extra,feet,left] of [['12','6','0'],['13','6','1'],['24.5','7','0.5'],['12.01234567891','6','0.01234567891']]) {
    const n = heightInches({raw:'5',mode:'pair',extra});
    expect(heightFields(n,'pair',true)).toEqual({mode:'pair',raw:feet,extra:left});
  }
  for (const invalid of ['0','-1','Infinity','NaN','1.5','']) expect(()=>read(invalid,'pair')).toThrow();
  expect(read('0','pair','1').main).toBe('2.54 cm');
  expect(read('5','pair','  ').main).toBe('152.4 cm');
  expect(read('5′24.5″').main).toBe('214.63 cm');
  expect(read('5\'10"').main).toBe('177.8 cm');
});

for (const mode of ['cm','m','pair','in','ft']) {
  it('checks every '+mode+' row using independent inch and centimetre arithmetic', () => {
    for (const {start} of heightRanges(mode)) {
      const {rows} = heightChart(mode,start);
      expect(rows).toHaveLength(10);
      rows.forEach((row,i)=>{
        const n = start+i;
        const metric = mode==='cm'||mode==='m';
        const hundredths = metric ? Math.round(n*10000/254) : mode==='ft' ? n*120 : n*100;
        const pair = Math.floor(hundredths/1200)+' ft '+hundredths%1200/100+' in';
        expect(row[mode==='pair'?0:1]).toBe(pair);
        if (metric) {
          expect(+row[0]).toBe(mode==='m'?n/100:n);
          expect(+row[2]).toBe(hundredths/100);
        } else {
          expect(+row[mode==='pair'?1:0]).toBe(mode==='ft'?n/10:n);
          expect(+row[2]).toBeCloseTo(hundredths*254/10000,10);
        }
      });
    }
  });
}
