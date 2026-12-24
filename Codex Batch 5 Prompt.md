# Batch 5: five new converter pages

Read AGENTS.md, PRODUCT.md and DESIGN.md first. Use the Astro docs MCP if available and the tailwind-4-docs skill where needed (do not run its scripts or accept any licence), $impeccable for UI and $humanizer for page text.

Before you start, run `git status` and confirm you are on the latest `main` with a clean tree. If not, stop and tell me.

## Scope

Build in this order, one at a time:

1. /kitchen-cooking/grams-to-cups/
2. /kitchen-cooking/ml-to-cups/
3. /date-time/what-year-was-i-born/
4. /maths-geometry/patio-slope-calculator/
5. /kitchen-cooking/freezing-time-calculator/

Add the /date-time/ hub only if it does not exist. Update the home page, search, sitemap and internal links. If the About page does not describe every current category, update that one sentence. Do not otherwise change existing converter logic or page text, except to add links. Never link to a page that does not exist.

## Rules for every page

- Same layout and design system as the finished pages: one intro sentence, one helper line under the input, no "What this converter does" or "How to use it" sections.
- Guide: a short method with one formula block, at most three worked examples, a reverse calculation where it applies, at most two common mistakes, and the FAQs listed.
- One compact reference table. Instant results, Copy, Reset, Swap where there is a reverse, 44 px touch targets, numeric keypad.
- Static HTML and client-side JavaScript. Table and FAQ text must be in the initial HTML.
- Structured data: WebPage, WebApplication, BreadcrumbList, en-GB. No FAQPage, HowTo or ratings.
- British English. Exact keyword phrases are not required.
- Maths in src/lib; generate tables and examples from it.
- Keep ADS_ENABLED = false. No blank ad gaps, no affiliate links.
- Cite only official or primary pages you have actually opened. Verify every ingredient weight, cup size and constant against its source. If a source disagrees with a number below, stop and report it instead of changing it silently.

## Page 1: Grams to cups

Title: Grams to Cups Calculator | Flour, Sugar and More
H1: Grams to Cups Calculator
Meta: Convert grams to cups by ingredient. Compare flour, sugar and butter, select your recipe cup, and see decimal cups, practical fractions and grams.

Default 120 g plain flour. Ingredient search. Cup basis: US recipe chart (King Arthur, clearly labelled), metric 250 ml, custom grams per cup. Show decimal and the nearest eighth with ≈ and the difference in grams. Swap gives cups to grams. Grams 0 or more; custom factor above 0. Metric estimate = US g/cup × 250 ÷ 236.5882365, assuming the same packing.

Table (ingredient, grams, US recipe cups): plain flour 60 = ½; plain flour 120 = 1; granulated sugar 198 = 1; packed brown sugar 213 = 1; unsifted icing sugar 113 = 1; butter 113 = ½. Say that weights vary with packing.
Examples: 180 g flour = 1½ cups; 99 g white sugar = ½ cup; 100 g flour ≈ 0.8333 cup against 100 g sugar ≈ 0.5051 cup.
FAQs: How do I convert g to cups? Why does the calculator ask for an ingredient? How many cups is 100 g of flour? Is 100 g of sugar the same volume as flour? Which cup size should I use for a UK recipe? How do I convert cups back to grams?

Fix:
- GC1: cooking content only, nothing about other subjects.
- GC2: grams input and cup result are visible at once.
- GC3: ingredient choice changes the result.
- GC4: US and metric cups can be chosen.
- GC5: table is ingredient, grams and cups, matching the live result.
- GC6: cups to grams by Swap.
- GC7: level or packed note and practical kitchen fractions tied to the result.

## Page 2: ml to cups

Title: ml to Cups Converter | 80 ml in Metric and US Cups
H1: ml to Cups Converter
Meta: Convert ml to cups using 250 ml metric, 240 ml US labelling or US customary measures. See 80 ml in cups, useful fractions and the reverse conversion.

Default 80 ml with metric 250 ml selected. Also US customary 236.5882365 ml, US labelling 240 ml and custom above 0. Decimals 2 to 6. Presets 60, 80, 125, 240, 250. Show exact fractions separately; rounded fractions need ≈ and the ml difference. Do not claim a universal UK cup.

Table (ml = 250 ml / 240 ml / US customary): 30 = 0.12 / ⅛ / 0.1268; 60 = 0.24 / ¼ / 0.2536; 80 = 0.32 / ⅓ / 0.3381; 120 = 0.48 / ½ / 0.5072; 125 = 0.5 / 25⁄48 / 0.5283; 240 = 0.96 / 1 / 1.0144; 250 = 1 / 25⁄24 / 1.0567.
Examples: 80 ÷ 250 = 0.32; 80 ÷ 240 = ⅓; ⅓ of a metric cup ≈ 83.33 ml, 3.33 ml over.
FAQs: How do I convert 80 ml to cups? What is 80 ml in cups for a UK recipe? Is 80 ml exactly one third of a cup? How many millilitres are in a US cup? Is 250 ml always one cup? How do I convert cups back to ml?

Fix:
- MC1: 80 ml gives 0.32 metric cup, not 80 cups.
- MC2: 250 ml gives 1 metric cup.
- MC3: cup standard selector.
- MC4: correct reverse; swapping twice returns 80 ml.
- MC5: table has correct values and units.
- MC6: explain how the ⅓ cup relation depends on cup size.
- MC7: complete title, British spelling in the H1 and text.

## Page 3: What year was I born

Title: What Year Was I Born If I’m 18? | Birth Year Calculator
H1: What Year Would You Be Born to Be 18?
Meta: Find your birth year at 16, 18, 19 or any age. Check both possible years, see the exact date range and compare being 18 now with turning 18 this year.

Default age 18, today in Europe/London, dates shown DD/MM/YYYY. Two modes: current age and turning this year. Birthday had: Yes / No / Not sure (Not sure shows both years and the date range; a birthday today counts as Yes). Age is a whole number, 0 or more; reject impossible cases (for example "No" on 31 December). Reverse: birth date to completed age. State the 29 February rule. Years have no thousands comma.

Method: had birthday, Y − age; not yet, Y − age − 1; turning, Y − age.
Table (age: birthday passed / still due) for ages 16 to 21. Generate the years from the current London date and label it "As of" that date. It must not go stale after 1 January.
Test fixtures with reference date 21/12/2026: 18 passed = 2008, not yet = 2007; turning 18 = 2008; 19 not yet = 2006; age 18 range 22/12/2007 to 21/12/2008 inclusive.
FAQs: If I’m 18, what year was I born? What year was I born if I’m 19? What year was I born if I was 16 in 2025? What year was I born if my birthday is today? What year will I turn 18? Why are there two possible birth years?

Fix:
- YB1: current age and turning age are separate; a pending birthday is handled.
- YB2: "turning 18 this year" and "18 today" give their own answers.
- YB3: correct reverse calculation.
- YB4: "Not sure" shows the possible range.
- YB5: table of birth years for 16, 18 and 19.
- YB6: steps and examples explain the one-year difference.
- YB7: no "2,008"; complete meta description.

## Page 4: Patio slope

Title: Patio Pitch Calculator | Fall in mm, Ratio and %
H1: Patio Pitch Calculator
Meta: Calculate patio fall in mm from a run in metres and a slope such as 1 in 60. Check the low edge level, gradient and angle for paving or a concrete slab.

Default 3 m at 1:60. Units m and mm, or ft and in. Slope as ratio, % or mm per metre. Reverse: run and drop to gradient. Optional high level gives low level. Diagram with fall arrow and horizontal run. Run and N above 0; zero drop reads "flat"; negative fall reverses the arrow. Tell the user to follow their project specification; the ratios are examples, not design rules.

Method: drop mm = 1000 × run (m) ÷ N; grade % = drop ÷ (10 × run); angle = atan(drop ÷ (1000 × run)).
Table (run: 1:40 / 1:60 / 1:80 in mm): 1.2 m 30/20/15; 2.4 m 60/40/30; 3 m 75/50/37.5; 3.6 m 90/60/45; 4.8 m 120/80/60; 6 m 150/100/75.
Examples: 3 m at 1:60 = 50 mm, about 1.667%; 4.8 m at 1:80 = 60 mm, high 1,200 mm gives low 1,140 mm; 60 mm over 3 m = 2% or 1:50.
FAQs: How does a patio pitch calculator work? How much fall is 1 in 60 over 3 metres? How do I use a paver patio slope calculator? Can a patio fall calculator use percentages? How do I check an existing concrete slab slope? Why does patio slope depend on the surface?

Fix:
- PP1: total drop in mm for the low edge, not roof pitch.
- PP2: direct 1:60 and run input.
- PP3: patio default (3 m, 1:60).
- PP4: title and meta promise only what the page does (no volume, bags or cost).
- PP5: table always states the run.
- PP6: diagram of the fall line and both edge levels.
- PP7: worked example of measuring an existing fall.

## Page 5: Water freezing time

Title: How Long Does Water Take to Freeze? | Calculator
H1: Water Freezing Time Calculator
Meta: Estimate how long water takes to freeze in a tray. Enter the water volume and temperatures, then compare cooling time with the time to freeze solid.

Plain water only. Inputs: ml per cavity, number of cavities, start °C (optional °F), freezer °C, and either conductance K in W/K or a timing from the same tray. Start 0 or above, freezer below 0, K above 0. Show cooling time, freezing time and total. Cavity count changes total volume, not the time per cavity. Label uncalibrated output "Illustrative only". Do not use the appliance wattage.

Method: mass kg ≈ ml ÷ 1000; cooling s = m × 4180 × ln((T − F) ÷ (−F)) ÷ K; freezing s = m × 334000 ÷ (K × (−F)). Calibration: K = model seconds at K = 1 ÷ observed seconds. State the limits (supercooling, airflow, tray material). This is not food safety advice.
Table (start 20 °C, freezer −18 °C; minutes at K = 0.20 / 0.10): 20 ml 36/72; 50 ml 90/181; 100 ml 181/361; 200 ml 361/723. Say these are model values, not measurements.
Examples: 20 ml at K 0.10 ≈ 72 min; 100 ml ≈ 361 min; 100 ml starting at 5 °C ≈ 326 min.
FAQs: How long does it take for water to freeze? How long will it take for water to freeze at −18 °C? How long does water take to freeze in a freezer tray? When does water start to form ice? Why does freezing time change with container shape? How do I calibrate the calculator for my freezer?

Fix:
- WF1: plain water is the default and only substance.
- WF2: no hidden or fixed water percentage.
- WF3: no sphere or radius input for ice cubes.
- WF4: enter ml per cavity and cavity count.
- WF5: compare first cooling to 0 °C with fully solid.
- WF6: no unrelated baking or catering content.
- WF7: one H1, one FAQ section, answer on the first screen.

## Testing and report

- Unit tests for every table row, example and edge case (empty, zero, negative, invalid, rounding, leap day, year change).
- Extend the browser check to all tools at 320, 375, 768 and 1440 px.
- Run npm test, npm run build, npx astro check and npm run verify.
- Save "Batch 5 Report.md": GC1 to WF7 (35 items) marked done or not done with where each is handled, the full text of the five pages, and anything unresolved.
- Do not commit or push.
