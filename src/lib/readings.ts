import { measureTools, type MeasureId } from '../measureTools';
import type { Entry } from './measure';
import { weight, weightTable } from './weight';
import { height, heightChart } from './height';
import { angle, angleTable } from './angle';
import { area, areaTable } from './area';

export const read = { weight, height, angle, area };
export const reference = {
  weight: weightTable('kg', measureTools.weight.initial),
  height: heightChart('cm', 170),
  angle: angleTable,
  area: areaTable,
};
export const modes: Record<MeasureId, Record<string, string>> = {
  weight: { kg: 'Kilograms (kg)', lb: 'Pounds (lb)', st: 'Stones and pounds' },
  height: {
    cm: 'Centimetres (cm)',
    m: 'Metres (m)',
    in: 'Total inches',
    ft: 'Decimal feet',
    pair: 'Feet and inches',
  },
  angle: { deg: 'Degrees (°)', rad: 'Radians (rad)' },
  area: { rectangle: 'Rectangle', circle: 'Circle', triangle: 'Triangle' },
};
export function initialEntry(id: MeasureId): Entry {
  return {
    mode: Object.keys(modes[id])[0],
    raw: String(measureTools[id].initial),
    extra: id === 'area' ? '12' : '0',
    unit: 'in',
    second: 'in',
    quantity: '1',
    places: id === 'angle' ? 6 : 2,
  };
}
export function rowKey(id: MeasureId, row: string[]) {
  return id === 'height' ? row[0] : row[0].replace('°', '');
}
export function fields(id: MeasureId, mode: string) {
  switch (mode) {
    case 'st':
      return [
        'Stone (st)',
        'Pounds (lb)',
        'Enter the pounds left over after counting whole stones.',
      ];
    case 'pair':
      return ['Feet (ft)', 'Inches (optional)', 'Leave inches blank for whole feet.'];
    case 'rectangle':
      return ['Length', 'Width', 'Select a unit for each side.'];
    case 'circle':
      return ['Diameter', '', 'Measure across the centre of the circle.'];
    case 'triangle':
      return ['Base', 'Height', 'Measure height at right angles to the base.'];
    case 'rad':
      return ['Radians', '', 'Enter a decimal or a fraction such as π/2.'];
    case 'deg':
      return ['Degrees', '', 'Negative angles and full turns are fine.'];
    default:
      return [
        modes[id][mode],
        '',
        id === 'height'
          ? 'You can also paste a height such as 5′10″.'
          : 'Use a decimal point for part of a ' +
            (mode === 'kg' ? 'kilogram.' : 'pound.'),
      ];
  }
}
