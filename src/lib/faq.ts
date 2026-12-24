export function faqPage(items: Questions) {
  return {
    '@type': 'FAQPage',
    inLanguage: 'en-GB',
    mainEntity: items.map(([name, text]) => ({
      '@type': 'Question', name,
      acceptedAnswer: { '@type': 'Answer', text },
    })),
  };
}

export type Questions = [string, string][];
export const homeFaq: Questions = [
    ['Do I need an account?', 'No. Open a tool and enter your measurements. You can use the guides and reference tables without signing up.'],
    ['What should I type into search?', 'Try a unit like “kg”, an ingredient like “milk” or a task like “exam extra time”. Clear the box to bring back the full list.'],
    ['Can I work backwards from an answer?', 'Look for Swap on converters that work in both directions. For example, you can start with feet and inches and switch to a height in centimetres.'],
    ['Does one litre always weigh a kilogram?', 'A litre of water weighs about a kilogram. A litre of milk weighs a little more and a litre of olive oil weighs less. Choose the liquid before converting.'],
    ['Why can a day on the countdown be shorter than 24 hours?', 'The UK clocks go forward in spring. Midnight to midnight then takes 23 hours, although the calendar advances by one day. In autumn the change works the other way.'],
  ];
