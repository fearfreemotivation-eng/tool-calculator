import { exact, type Exact } from './exact';
import {
  economy,
  fmt,
  groupSizes,
  mileages,
  quantity,
  slopes,
  solve,
} from './plannerMath';
import type { Planner } from '../batch10Tools';
export function chart(
  id: Planner,
  d = 2,
  reverse = false,
  name = 'Dried pasta',
  size: Exact = exact(75),
  unit = 'g',
) {
  if (id === 'portion')
    return {
      title: 'Food portion size chart',
      headers: ['People', name + ' required'],
      rows: groupSizes.map((n) => [String(n), quantity(size.times(n), unit)]),
    };
  if (id === 'rise')
    return {
      title: 'Rise over run conversion chart',
      headers: ['Rise : Run', 'Percentage', 'Angle'],
      rows: slopes.map(([a, b]) => [
        a + ' : ' + b,
        fmt((100 * a) / b, d) + '%',
        fmt(solve('slope', a, b).degrees, d) + '°',
      ]),
    };
  return {
    title: (reverse ? 'US' : 'UK') + ' MPG conversion chart',
    headers: [
      reverse ? 'US MPG' : 'UK MPG',
      reverse ? 'UK MPG' : 'US MPG',
      'Miles per litre',
      'L/100 km',
    ],
    rows: mileages.map((n) => {
      const t = economy(exact(n), reverse);
      return [
        String(n),
        (reverse ? t.uk : t.us).show(d),
        t.mpl.show(d),
        t.per100!.show(d),
      ];
    }),
  };
}
