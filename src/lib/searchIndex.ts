import { ids, path, tools, categories, type ToolId } from '../config';
import aliases from './aliases.json';
import { densities, liquidDensities } from './convert';
import { foodGroups } from './jug';
import { groups } from './gramCups';
import { foods } from './foodPortions';

const jug = Object.values(foodGroups).flat();
const ingredients: Partial<Record<ToolId, string[]>> = {
  jug,
  fluidOz: jug,
  gramCups: groups.flatMap((group) => group.names),
  portion: foods.map((food) => food.name),
  liquid: Object.keys(liquidDensities),
  ounce: Object.keys(densities),
};

// Only strings reach the browser. Keep curated phrases separate from unordered keywords.
export const searchIndex = ids.map((id) => {
  const { name, h1, slug, category, keywords } = tools[id];
  const names = ingredients[id] ?? [];
  const synonyms = names.flatMap((name) => {
    if (name.includes('oats')) return ['oats'];
    if (name === 'Plain yoghurt') return ['yogurt'];
    if (name === 'Plain flour' || name === 'Wheat flour')
      return ['all purpose flour'];
    return [];
  });
  return {
    path: path(id),
    aliases: aliases[path(id) as keyof typeof aliases] ?? [],
    labels: [name, h1, slug, ...names, ...synonyms],
    keywords: [keywords, category, categories[category][0]].join(' '),
  };
});
