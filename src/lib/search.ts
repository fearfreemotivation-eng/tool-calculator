import { validate } from './prefill';

const units = new Map<string, string>();
for (const row of [
  'kg kgs kilogram kilograms kilo kilos',
  'lb lbs pound pounds',
  'st stone stones',
  'oz ounce ounces',
  'g gram grams gramme grammes',
  'ml mls millilitre millilitres milliliter milliliters',
  'cup cups',
  'l litre litres liter liters ltr',
  'pt pint pints',
  'm metre metres meter meters mtr',
  'yd yard yards',
  'kn knot knots kts kt',
  'ton tons',
  'tonne tonnes',
  'gb gigabyte gigabytes',
  'tb terabyte terabytes',
  'mb megabyte megabytes mbs',
  'byte bytes',
  'deg degrees degree',
  'rad radian radians',
  'hr hour hours hrs',
  'day days',
  'week weeks',
  'f fahrenheit',
  'k kelvin',
]) {
  const [key, ...rest] = row.split(' ');
  for (const word of rest) units.set(word, key);
}
function literal(s: string) {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\bmiles per hour\b/g, 'mph')
    .replace(/\bsquare (metres?|meters?)\b/g, 'm2')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
function normal(s: string) {
  return literal(s)
    .split(/\s+/)
    .map((w) => units.get(w) || w)
    .join(' ');
}
const ignore = new Set(
  'a an the is are i how many calculator calculate converter conversion convert from to in into of my do what'.split(
    ' ',
  ),
);
const words = (s: string) =>
  normal(s)
    .split(' ')
    .filter((w) => w && !ignore.has(w));
const symbols = new Set([...units.values(), 'mph', 'm2']);

type Row = {
  path: string;
  aliases: string[];
  labels: string[];
  keywords: string;
};
export const comparison = (raw: string) =>
  /\blet (?:to )?buy\b/.test(normal(raw));

export function createSearch(index: Row[]) {
  const rows = index.map(({ path, aliases, labels, keywords }) => {
    const phrases = [...aliases, ...labels];
    const all = [...phrases, keywords].join(' ');
    return {
      path,
      aliases: aliases.map((a) => a.toLowerCase()),
      phrases: phrases.map(normal),
      ordered: phrases.map((a) => words(a).join(' ')),
      tokens: [...new Set([...words(all), ...literal(all).split(' ')])],
    };
  });
  return (raw: string) => {
    const input = raw.trim().toLowerCase();
    if (
      !input ||
      input.length > 200 ||
      comparison(input) ||
      /\bself employed\b/.test(normal(input))
    )
      return [];
    const numeric = /^(\d{1,12}(?:\.\d{1,10})?)\s*([a-z][a-z ]*)$/.exec(input);
    const phrase = normal(numeric?.[2] ?? input);
    // “How many GB in one TB?” asks for the amount in the second unit as input.
    const question = /^how many ([a-z]+) in (?:(?:a|an|one|1) )?([a-z]+)$/.exec(
      phrase,
    );
    const tokens =
      question && symbols.has(question[1]) && symbols.has(question[2])
        ? [question[2], question[1]]
        : words(phrase);
    if (!tokens.length && (phrase === 'calculator' || phrase === 'converter'))
      tokens.push(phrase);
    if (!tokens.length) return [];
    const key = tokens.join(' ');
    const ranked = rows
      .map((row) => {
        let score = 0;
        if (row.aliases.includes(input)) score = 1000;
        else if (row.phrases.includes(phrase)) score = 950;
        else if (row.ordered.includes(key)) score = 900;
        else {
          const exact = tokens.every((t) => row.tokens.includes(t));
          const prefix =
            exact ||
            tokens.every((t) =>
              row.tokens.some(
                (w) => w === t || (!symbols.has(t) && w.startsWith(t)),
              ),
            );
          if (prefix && row.ordered.some((a) => a.startsWith(key))) score = 800;
          // Keep a requested pair together even when an ingredient precedes it.
          else if (
            exact &&
            row.ordered.some(
              (a) =>
                a.includes(' ') && (' ' + key + ' ').includes(' ' + a + ' '),
            )
          )
            score = 700;
          else if (exact) score = 600;
          else if (prefix) score = 300;
        }
        return {
          path: row.path,
          score,
          prefill: undefined as ReturnType<typeof validate>,
        };
      })
      .filter((row) => row.score)
      .sort((a, b) => b.score - a.score);
    const top = ranked[0];
    // Token overlap alone never authorises an amount or determines its direction.
    if (
      numeric &&
      top &&
      top.score >= 900 &&
      top.score > (ranked[1]?.score ?? 0) &&
      /^(?:(?:us|uk|metric) )?[a-z]+ (?:to|in|into) [a-z]+$/.test(phrase)
    ) {
      const pair = key.replace(/^(?:metric ton|tonne) kg$/, 'ton kg');
      top.prefill = validate(top.path, pair, numeric[1]);
    }
    return ranked;
  };
}
