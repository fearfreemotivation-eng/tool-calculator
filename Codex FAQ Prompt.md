# FAQ Prompt: better FAQs and FAQPage JSON-LD

Run `git status` and `git pull` first. Stop if there are uncommitted changes. Read AGENTS.md, PRODUCT.md and DESIGN.md. Use $humanizer for all answer text.

## What changes

1. Add the questions listed below to the visible FAQ section of each page, and write the answers yourself.
2. Add FAQPage JSON-LD to every tool page and the home page.
3. This replaces the earlier "no FAQPage" rule. Update PRODUCT.md, AGENTS.md (if it mentions it) and tests/seo.mjs to match. HowTo, ratings and offers are still not allowed.

Do not change titles, meta descriptions, H1s, URLs, calculators, tables or any existing question and answer. Do not add new pages.

## New questions

Skip a question, and say why in your report, if an existing answer on that page already covers it. Fix obvious grammar but keep the meaning.

/weight-mass/kg-to-lb/
- How do I convert kg to lb without a calculator?

/weight-mass/kg-to-stone-and-pounds/
- How do I work out kg in stones and pounds by hand?
- How do I convert kg to stones and pounds in Excel?

/weight-mass/litres-to-kg/
- How many litres is 1 kg of milk or oil?

/weight-mass/ounces-to-grams/
- What is 3.5 grams in ounces?

/weight-mass/stones-to-kg/
- How many kg are in one stone?
- Is it better to weigh yourself in kg or stone? (Say they measure the same thing; no health advice.)

/kitchen-cooking/grams-to-cups/
- How many grams are in 3/4 cup?
- How many cups is 200 g of flour?

/kitchen-cooking/grams-to-ml/
- Can I convert ml back to grams for any ingredient?

/kitchen-cooking/ml-to-cups/
- How many cups is 100 ml?
- How many cups is 500 ml?

/kitchen-cooking/ounces-to-ml/
- How many ml are 8 oz, 16 oz and 32 oz?

/kitchen-cooking/pints-to-litres/
- How many pints are in 2, 3 and 5 litres?

/temperature/fahrenheit-to-kelvin/
- What is the formula for Fahrenheit to kelvin?

/length-height/linear-feet/
- What is a linear foot, and how long is 10 linear feet?
- How do I measure linear feet for cabinets?

/maths-geometry/degrees-to-radians/
- How do I convert radians to degrees?
- How do I convert degrees to radians in Excel?

/maths-geometry/square-inches-calculator/
- How do I convert square inches to square feet?
- How many square inches are in a square metre?

/date-time/days-until/
- How many days is it until Halloween or another date? (Explain how to pick the date. Never write a day count.)

/date-time/half-birthday-calculator/
- What is a half birthday?

/date-time/what-year-was-i-born/
- What year was I born if I'm 15, 17 or 21? (State the reference year and that the birthday can shift it by one.)

/digital-storage/bytes-to-mb/
- How do I convert bytes to MB in Excel?

/digital-storage/mb-to-bytes/
- How many KB are in 1 MB?

/digital-storage/gigabytes-to-terabytes/
- How do I convert TB to GB?
- What order do KB, MB, GB and TB go in?

/electrical/amps-to-watts/
- How do I work out amps from watts and volts?

/speed-pressure/knots-to-mph/
- How fast is a knot compared with 1 mph?

No new questions for pounds-to-stone, height-converter, patio-slope-calculator, exam-extra-time-calculator, hebrew-calendar-converter, freezing-time-calculator, mpg-to-km-per-litre or the home page. They get the JSON-LD only.

## Answer rules

- Direct answer in the first sentence. Usually 2 to 4 sentences, about 30 to 70 words.
- British English, plain language, no keyword stuffing, no filler.
- Take every number from src/lib and test it. State UK or US, the cup size, the ingredient or density, and decimal or binary wherever the answer depends on it.
- Excel formulas must be checked for correct syntax and correct results.
- Do not repeat the same wording across pages.

## JSON-LD rules

- Generate it from the same data as the visible FAQ, so the two can never differ.
- One FAQPage per page, in a <script type="application/ld+json">, in the initial HTML.
- Every visible question and answer is included; nothing that is not visible is included.
- @context "https://schema.org", inLanguage "en-GB". Plain text answers. Escape "<" safely.
- Keep the existing WebPage, WebApplication and BreadcrumbList data.

## Testing and report

- Test that each page's JSON-LD parses, matches the visible FAQ exactly and appears once; that no question repeats on a page; and that every new number is correct.
- Run npm test, npm run build, npm run verify and node tests/seo.mjs.
- Report: a list of pages with each new question and its full answer, anything skipped, and anything unresolved.
- Do not commit or push.
