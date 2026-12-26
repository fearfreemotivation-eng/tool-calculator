import { densities, liquidDensities, ml } from './convert';

// King Arthur uses US customary measures. Keep the original weights per
// cup (or fraction of a cup) and the full volume, as on Grams to cups.
const cup = 236.5882365;
export const jugDensities: Record<string, number> = {
  ...densities,
  'Granulated sugar': 198 / cup,
  Butter: 113 / (cup / 2),
  'Vegetable oil': liquidDensities['Vegetable oil'],
  'Sunflower oil': liquidDensities['Sunflower oil'],
  Honey: liquidDensities.Honey,
  'Caster sugar': 190 / cup,
  'Icing sugar': 113 / cup,
  'Soft brown sugar': 213 / cup,
  'Golden syrup': 350 / 250, // Australian Women's Weekly metric cup
  'Self-raising flour': 113 / cup,
  'Cocoa powder': 42 / (cup / 2),
  'Double cream': 0.94,
  'Plain yoghurt': 1.06, // FAO/INFOODS, plain unsweetened, FNDDS 4.1
  'Rolled oats': 89 / cup,
  'Uncooked white rice': 0.82,
  'Table salt': 18 / (cup / 16),
};

export const quickFoods = {
  Water: 'Water', Milk: 'Milk', Flour: 'Wheat flour',
  Sugar: 'Granulated sugar', Butter: 'Butter',
};
export const foodGroups = {
  'Flour & baking': ['Wheat flour', 'Self-raising flour', 'Cocoa powder'],
  'Sugars & sweeteners': ['Granulated sugar', 'Caster sugar', 'Icing sugar', 'Soft brown sugar', 'Honey', 'Golden syrup'],
  'Oils & fats': ['Butter', 'Olive oil', 'Vegetable oil', 'Sunflower oil'],
  Dairy: ['Milk', 'Double cream', 'Plain yoghurt'],
  'Grains & cereals': ['Rolled oats', 'Uncooked white rice'],
  'Other ingredients': ['Water', 'Table salt'],
};

const flourNote = 'Packed flour takes up less space. For accuracy, weigh it on scales.';
export const foodNotes: Record<string, string> = {
  'Wheat flour': flourNote,
  'Self-raising flour': flourNote,
  'Soft brown sugar': 'Pack the sugar firmly before levelling it.',
  'Icing sugar': 'Measure before sifting.',
  Butter: 'Use solid butter. Check the weight marks on the wrapper.',
  'Vegetable oil': 'This estimate uses soya oil.',
  'Plain yoghurt': 'Use plain, unsweetened yoghurt.',
  'Rolled oats': 'Use dry, uncooked rolled oats. The volume varies with flake size and how much the oats have settled.',
  'Cocoa powder': 'Use unsweetened cocoa powder.',
};

export function chartTitle(reverse: boolean) {
  return reverse ? 'Ml to grams conversion chart' : 'Grams to ml conversion chart';
}

export function jugNumber(value: number) {
  return value.toLocaleString('en-GB', value < 1
    ? { maximumSignificantDigits: 4 }
    : { maximumFractionDigits: 2 });
}

export function jugChart(food: string, density: number, reverse: boolean) {
  const names = [food, ...Object.keys(densities).filter(name => name !== food)].slice(0, 4);
  const factors = names.map((name, i) => i ? jugDensities[name] : density);
  return {
    headers: [
      reverse ? 'Millilitres (ml)' : 'Grams (g)',
      ...names.map(name => (name === 'Custom' ? 'Custom density' : name) + (reverse ? ' (g)' : ' (ml)')),
    ],
    rows: [5, 10, 15, 25, 50, 75, 100, 125, 150, 200, 250, 500, 1000].map(n =>
      [String(n), ...factors.map(d => jugNumber(ml(n, d, reverse)))]),
  };
}
