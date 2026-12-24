# Batch 5 report

Five calculators added. The existing Date & time hub now includes the birth year calculator. The home page, search, category lists, related links and sitemap use the shared registry. About already describes all eight categories, so its copy is unchanged. Existing calculations and guides are unchanged. ADS_ENABLED remains false.

## Verification

- `npm test` passed 241 tests in five files. The 40 new tests in `tests/batch5.test.ts` cover all 29 rows plus examples and boundary cases.
- `npm run build` produced 38 pages. `npx astro check` checked 66 files with no errors, warnings or hints.
- `npm run verify` passed for 24 tools at 320, 360, 375, 768, 1366 and 1440 px. All 62 internal destinations resolved. No page or console errors. Checks include static answers, tables and FAQs, metadata, schema, search, input and result visibility, touch target size, clipboard, reset and mode changes.
- Chrome used the fixed instant 28 March 2027 at 12:00 UTC. The birth-year checks confirm the client refreshes the December 2026 build snapshot. Unit tests cover London year rollover, the supplied 21 December fixture and leap days.

## Source and calculation checks

- [King Arthur Baking](https://www.kingarthurbaking.com/learn/ingredient-weight-chart) gives 120 g all-purpose flour, 198 g white granulated sugar, 213 g packed brown sugar and 113 g unsifted confectioners’ sugar per cup. The butter entry gives 113 g per half cup. The calculator uses the British ingredient names.
- [NSW Health](https://www.health.nsw.gov.au/heal/schools/Documents/oosh/EatSmartPlaySmart_Manual_ThirdEdition-V7.pdf#page=81) defines a metric cup as 250 ml. [FDA household measures](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/guidance-industry-guidelines-determining-metric-equivalents-household-measures) specify 240 ml for US nutrition labels.
- [NIST Handbook 133](https://nvlpubs.nist.gov/nistpubs/hb/2012/NIST.HB.133-2013.pdf#page=167) supplies the exact US definitions. A customary cup is 8 of the 128 fluid ounces in a 231 cubic inch gallon. At 2.54 cm per inch this gives 236.5882365 ml. The handbook rounds its displayed ml equivalent. [NIST length factors](https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors) give 0.3048 m per international foot.
- [FAO/INFOODS](https://www.fao.org/4/ap815e/ap815e.pdf#page=9) gives water at about 1 g/ml. The [ice storage study, table 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC11891728/pdf/#page=6) supplies the liquid heat capacity of 4,180 J/(kg·K) and fusion energy of 334 kJ/kg. Its shared phase-change density is for its enclosure model. We use the liquid fill volume and the requested approximate liquid density. [NIST temperature scales](https://www.nist.gov/pml/owm/si-units-temperature) confirm the Fahrenheit conversion and freezing point. Conductances are illustrative input values.

## Decisions and limitations

- The grams page rounds practical portions to eighths. The ml page compares thirds and eighths and displays the closest, with the exact fraction on a separate line. Both start at four decimal places. The metric ingredient conversion assumes equal packing.
- For 29 February births, completed age increases on 1 March in a non-leap year. The static age table is dated and refreshes on load and at London date changes with JavaScript. Without JavaScript the dated build snapshot remains.
- Patio levels use a relative high edge of zero if none is supplied. The diagram shows direction and edge levels and is schematic. The example ratios do not specify a drainage design.
- The ice tray starts at one 20 ml cavity, 20 °C water, −18 °C freezer and K = 0.10 W/K. Timing mode solves for K under the entered conditions. Use the derived K in conductance mode to estimate another starting temperature. The model has not been validated on a physical freezer.
- No known failed checks. Browser tests used installed desktop Chrome with simulated widths. Physical mobile keyboards and other engines were not tested.
- Local main matched origin/main at the start. The prompt was the only initial exception and remains untouched. No unexpected changes, commit or push. Astro MCP was unavailable. The existing project styles were reused without running Tailwind skill scripts or accepting a licence. UI and prose were reviewed with Impeccable and Humanizer guidance.

## Checklist

Paths below refer to `src/lib` unless stated otherwise. Shared rendering uses `src/components/LiveTool.astro`, `src/components/Answer.astro` and the shared Astro tool route.

| Item | Status | Requirement | Implementation |
| --- | --- | --- | --- |
| GC1 | Done | cooking content only, nothing about other subjects. | gramCups.ts guide and kitchen peers |
| GC2 | Done | grams input and cup result are visible at once. | LiveTool.astro and tests/preview.mjs |
| GC3 | Done | ingredient choice changes the result. | gramCups.ts ingredient lookup and datalist |
| GC4 | Done | US and metric cups can be chosen. | gramCups.ts basis and cups.ts factors |
| GC5 | Done | table is ingredient, grams and cups, matching the live result. | gramCups.ts sample and cups functions |
| GC6 | Done | cups to grams by Swap. | cups.ts cupResult and liveClient.ts Swap |
| GC7 | Done | level or packed note and practical kitchen fractions tied to the result. | gramCups.ts helper and cups.ts practical difference |
| MC1 | Done | 80 ml gives 0.32 metric cup, not 80 cups. | mlCups.ts default and cupResult |
| MC2 | Done | 250 ml gives 1 metric cup. | cups.ts exact ratio |
| MC3 | Done | cup standard selector. | mlCups.ts basis field |
| MC4 | Done | correct reverse; swapping twice returns 80 ml. | cups.ts exact reverse and liveClient.ts swap history |
| MC5 | Done | table has correct values and units. | mlCups.ts table |
| MC6 | Done | explain how the ⅓ cup relation depends on cup size. | mlCups.ts examples and FAQs |
| MC7 | Done | complete title, British spelling in the H1 and text. | src/newTools.ts and mlCups.ts guide |
| YB1 | Done | current age and turning age are separate; a pending birthday is handled. | birthYear.ts mode and had fields |
| YB2 | Done | "turning 18 this year" and "18 today" give their own answers. | birthYear.ts calculate and examples |
| YB3 | Done | correct reverse calculation. | birthYear.ts completed |
| YB4 | Done | "Not sure" shows the possible range. | birthYear.ts range |
| YB5 | Done | table of birth years for 16, 18 and 19. | yearTable and batch5Client.ts refreshYears |
| YB6 | Done | steps and examples explain the one-year difference. | birthYear.ts method and December examples |
| YB7 | Done | no "2,008"; complete meta description. | yearText and src/newTools.ts |
| PP1 | Done | total drop in mm for the low edge, not roof pitch. | patio.ts slope and calculate |
| PP2 | Done | direct 1:60 and run input. | patio.ts run and amount |
| PP3 | Done | patio default (3 m, 1:60). | patio.ts default fields |
| PP4 | Done | title and meta promise only what the page does (no volume, bags or cost). | src/newTools.ts |
| PP5 | Done | table always states the run. | patio.ts table |
| PP6 | Done | diagram of the fall line and both edge levels. | src/components/FallDiagram.astro and batch5Client.ts draw |
| PP7 | Done | worked example of measuring an existing fall. | patio.ts existing slab example |
| WF1 | Done | plain water is the default and only substance. | freezing.ts water model |
| WF2 | Done | no hidden or fixed water percentage. | freezing.ts mass from full fill volume |
| WF3 | Done | no sphere or radius input for ice cubes. | freezing.ts fields |
| WF4 | Done | enter ml per cavity and cavity count. | freezing.ts amount and count |
| WF5 | Done | compare first cooling to 0 °C with fully solid. | freeze and breakdown in calculate |
| WF6 | Done | no unrelated baking or catering content. | freezing.ts water-only guide |
| WF7 | Done | one H1, one FAQ section, answer on the first screen. | shared route and tests/preview.mjs viewport checks |

## Full page text

Metadata, calculator text, the built default answer, complete article, tables, FAQs and links follow. Shared header and footer omitted. Each page has Copy and Reset, with “Copied” on success and “Select the result to copy it manually.” on failure. The fallback reads “Enable JavaScript for live results.”

## Grams to Cups Calculator

`/kitchen-cooking/grams-to-cups/`

**Title** Grams to Cups Calculator | Flour, Sugar and More

**Meta** Convert grams to cups by ingredient. Compare flour, sugar and butter, select your recipe cup, and see decimal cups, practical fractions and grams.

Measure a recipe ingredient in cups or grams.

Find an ingredient · Plain flour / Granulated sugar / Packed brown sugar / Unsifted icing sugar / Butter

Cup basis · US recipe chart (King Arthur) / Metric (250 ml estimate) / Custom grams per cup

Grams per cup · Use the grams per cup given in your recipe.

Grams (g) · 120

Swap direction · Cups · Enter a decimal or a fraction such as 1/3.

Level flour and pack brown sugar before measuring.

**Result** 1 cup

1 cup · 0 g difference

120 g per cup

Copy · Reset

View reference table ↓

### Measuring by ingredient

Cups = grams ÷ grams per cup

Choose the ingredient you weighed. For a metric estimate, multiply its US chart weight by 250 and divide by 236.5882365. This assumes the same packing.

### King Arthur recipe weights

Weights vary with packing. The chart uses level plain flour, packed brown sugar and unsifted icing sugar.

Scroll sideways to see all columns ↔

| Ingredient | Grams | US recipe cups |
| --- | --- | --- |
| Plain flour | 60 | ½ |
| Plain flour | 120 | 1 |
| Granulated sugar | 198 | 1 |
| Packed brown sugar | 213 | 1 |
| Unsifted icing sugar | 113 | 1 |
| Butter | 113 | ½ |

### Worked examples

**Plain flour**

180 g of plain flour fills 1½ US recipe cups.

**White sugar**

99 g of granulated sugar fills ½ cup.

**Two 100 g portions**

100 g of flour takes about 0.8333 cup. The same weight of granulated sugar takes about 0.5051 cup.

### Cups back to grams

Multiply the number of cups by the weight of one cup. Swap keeps the ingredient and cup basis.

### Common mistakes

**Scooping flour straight from the bag**

A scoop can compact the flour. Spoon it into the cup and level the top.

**Rounding too early**

The nearest eighth is a practical measure. Check the gram difference before you round a baking quantity.

### Frequently asked questions

**How do I convert g to cups?**

Divide the weight by the grams in one cup of that ingredient.

**Why does the calculator ask for an ingredient?**

A cup of sugar weighs more than a cup of flour, so the same weight fills less of the cup.

**How many cups is 100 g of flour?**

Using the US recipe chart, 100 g of plain flour is about 0.8333 cup.

**Is 100 g of sugar the same volume as flour?**

No. The sugar fills roughly half a cup while the flour fills more than three quarters.

**Which cup size should I use for a UK recipe?**

Check the recipe’s measuring notes. Choose metric for a 250 ml cup or enter the author’s grams per cup.

**How do I convert cups back to grams?**

Tap Swap and enter cups. The result uses the weight for your selected ingredient.

### Sources

[King Arthur Baking · Ingredient weight chart ↗](https://www.kingarthurbaking.com/learn/ingredient-weight-chart)

[NSW Health · Metric cup and spoon measures ↗](https://www.health.nsw.gov.au/heal/schools/Documents/oosh/EatSmartPlaySmart_Manual_ThirdEdition-V7.pdf#page=81)

[NIST Handbook 133 · Units of capacity and length ↗](https://nvlpubs.nist.gov/nistpubs/hb/2012/NIST.HB.133-2013.pdf#page=167)

Last updated 24 December 2026

### Related tools

- [Grams to ml](https://propersums.co.uk/kitchen-cooking/grams-to-ml/)
- [Pints to litres](https://propersums.co.uk/kitchen-cooking/pints-to-litres/)
- [Ounces to ml](https://propersums.co.uk/kitchen-cooking/ounces-to-ml/)
- [ml to cups](https://propersums.co.uk/kitchen-cooking/ml-to-cups/)

## ml to Cups Converter

`/kitchen-cooking/ml-to-cups/`

**Title** ml to Cups Converter | 80 ml in Metric and US Cups

**Meta** Convert ml to cups using 250 ml metric, 240 ml US labelling or US customary measures. See 80 ml in cups, useful fractions and the reverse conversion.

Check how much of a cup your liquid fills.

Cup size · Metric (250 ml) / US label (240 ml) / US customary (236.5882365 ml) / Custom

Millilitres per cup

Decimals · 2 to 6 (default 4)

Millilitres (ml) · 80

60 · 80 · 125 · 240 · 250

Swap direction · Cups · Enter a decimal or a fraction such as 1/3.

Match the cup size to the recipe or measuring jug.

**Result** 0.32 cups

Exact · 8⁄25 cup

≈ ⅓ cup · 3.33 ml over

Copy · Reset

View reference table ↓

### Finding the right cup

Cups = millilitres ÷ millilitres per cup

A metric cup holds 250 ml. US nutrition labels use 240 ml and a US customary cup holds 236.5882365 ml.

### Comparing cup sizes

The US customary column is rounded to four decimal places. The other two columns give exact amounts.

Scroll sideways to see all columns ↔

| ml | Metric cups (250 ml) | US label cups (240 ml) | US customary cups |
| --- | --- | --- | --- |
| 30 | 0.12 | ⅛ | 0.1268 |
| 60 | 0.24 | ¼ | 0.2536 |
| 80 | 0.32 | ⅓ | 0.3381 |
| 120 | 0.48 | ½ | 0.5072 |
| 125 | 0.5 | 25⁄48 | 0.5283 |
| 240 | 0.96 | 1 | 1.0144 |
| 250 | 1 | 25⁄24 | 1.0567 |

### Worked examples

**A metric cup**

80 ÷ 250 = 0.32 cup.

**A US nutrition label**

80 ÷ 240 = ⅓ cup.

**Using a third-cup scoop**

One third of a metric cup holds about 83.33 ml. That’s 3.33 ml over 80 ml.

### Cups back to ml

Multiply the number of cups by the selected volume. Swap keeps the exact fraction for the return calculation.

### Common mistakes

**Assuming every UK recipe uses the same cup**

Check the author’s cup size. If the recipe gives millilitres, use the scale on a jug.

**Treating a rounded scoop as exact**

The ≈ symbol marks a nearby measure. The difference tells you how much to add or remove.

### Frequently asked questions

**How do I convert 80 ml to cups?**

Divide 80 by the volume of your cup in millilitres.

**What is 80 ml in cups for a UK recipe?**

For a 250 ml cup it’s 0.32 cup. A UK recipe can use a different cup size.

**Is 80 ml exactly one third of a cup?**

Yes for a 240 ml cup. For a metric cup, a third is just over 80 ml.

**How many millilitres are in a US cup?**

US customary measures use 236.5882365 ml per cup. US nutrition labels use 240 ml.

**Is 250 ml always one cup?**

Only when the recipe defines one cup as 250 ml.

**How do I convert cups back to ml?**

Choose Swap and enter the number of cups. You can type a fraction such as 1/3.

### Sources

[NSW Health · Metric cup and spoon measures ↗](https://www.health.nsw.gov.au/heal/schools/Documents/oosh/EatSmartPlaySmart_Manual_ThirdEdition-V7.pdf#page=81)

[NIST Handbook 133 · Units of capacity and length ↗](https://nvlpubs.nist.gov/nistpubs/hb/2012/NIST.HB.133-2013.pdf#page=167)

[US FDA · Household measures on food labels ↗](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/guidance-industry-guidelines-determining-metric-equivalents-household-measures)

Last updated 24 December 2026

### Related tools

- [Grams to ml](https://propersums.co.uk/kitchen-cooking/grams-to-ml/)
- [Pints to litres](https://propersums.co.uk/kitchen-cooking/pints-to-litres/)
- [Ounces to ml](https://propersums.co.uk/kitchen-cooking/ounces-to-ml/)
- [Grams to cups](https://propersums.co.uk/kitchen-cooking/grams-to-cups/)

## What Year Would You Be Born to Be 18?

`/date-time/what-year-was-i-born/`

**Title** What Year Was I Born If I’m 18? | Birth Year Calculator

**Meta** Find your birth year at 16, 18, 19 or any age. Check both possible years, see the exact date range and compare being 18 now with turning 18 this year.

Check your birth year or your age today.

Age to check · Current age / Turning this year

Birthday had? · Not sure / Yes / No

Age in years · 18

Age you turn this year · Use the age you reach by 31 December.

Swap direction · Birth date (DD/MM/YYYY) · Enter eight digits for day, month and year.

Count a birthday today as Yes. Dates use London time.

**Answer** 2007 or 2008

25/12/2007 to 24/12/2008 inclusive · As of 24/12/2026

Copy · Reset

View reference table ↓

### Your age today or this year

Birth year = current year − age − 1 if your birthday is still due, or current year − age otherwise.

For the age you turn this year, subtract that age from the year. For your current age, go back one more year if your birthday is still to come.

### Birth years by current age

As of 24/12/2026 in London. A birthday today counts as passed.

Scroll sideways to see all columns ↔

| Age | Birthday passed | Still due |
| --- | --- | --- |
| 16 | 2010 | 2009 |
| 17 | 2009 | 2008 |
| 18 | 2008 | 2007 |
| 19 | 2007 | 2006 |
| 20 | 2006 | 2005 |
| 21 | 2005 | 2004 |

### Worked examples

**Aged 18 on 21/12/2026**

With a birthday already celebrated, the year is 2008. With a birthday still due, it’s 2007. The full range is 22/12/2007 to 21/12/2008 inclusive.

**Turning 18 in 2026**

Everyone turning 18 during 2026 was born in 2008, even if they’re still 17 in December.

**Aged 19 with a birthday still due**

On 21/12/2026, that puts your birth year in 2006.

### From a birth date to your age

Choose Swap and replace the example date with your own. The calculator counts completed years. For a 29 February birthday, it counts the next year of age on 1 March in a non-leap year.

### Common mistakes

**Subtracting one year twice**

When you know the age you turn this year, the birthday date makes no difference.

### Frequently asked questions

**If I’m 18, what year was I born?**

Use the row for 18. Read the first year if you’ve had your birthday and the second if it’s still due.

**What year was I born if I’m 19?**

Subtract 19 from the current year if your birthday has passed. Otherwise subtract 20.

**What year was I born if I was 16 in 2025?**

You were born in 2009 if you turned 16 that year, or 2008 if you were still waiting to turn 17.

**What year was I born if my birthday is today?**

Choose Yes. Subtract the age you reached today from this year.

**What year will I turn 18?**

Add 18 to your birth year.

**Why are there two possible birth years?**

People of the same age can have birthdays on opposite sides of New Year. Your birthday decides which year applies.

### Sources

[US Naval Observatory · Leap years ↗](https://aa.usno.navy.mil/faq/leap_years)

[GOV.UK · UK clock changes ↗](https://www.gov.uk/when-do-the-clocks-change)

Last updated 24 December 2026

### Related tools

- [Half birthday calculator](https://propersums.co.uk/date-time/half-birthday-calculator/)
- [Days until](https://propersums.co.uk/date-time/days-until/)
- [Pounds to stone](https://propersums.co.uk/weight-mass/pounds-to-stone/)
- [Litres to kg](https://propersums.co.uk/weight-mass/litres-to-kg/)

## Patio Pitch Calculator

`/maths-geometry/patio-slope-calculator/`

**Title** Patio Pitch Calculator | Fall in mm, Ratio and %

**Meta** Calculate patio fall in mm from a run in metres and a slope such as 1 in 60. Check the low edge level, gradient and angle for paving or a concrete slab.

Find the drop between the two edges of your patio.

Units · m and mm / ft and in

Slope format · 1 in N / Percentage / mm per metre

Run (m) · 3 / Run (ft)

High (mm, optional) / High (in, optional)

Slope (1 in N) · 60 / Grade (%) / Fall (mm/m)

Swap direction · Drop (mm) / Drop (in) · +/−

High 0 mm · Low −50 mm

Horizontal run 3 m · Relative levels · Not to scale

Use the horizontal run and your project specification.

**Result** 50 mm

1.667% · 1 in 60 · 0.955° · 16.667 mm/m

Copy · Reset

View reference table ↓

### Finding the low edge

Drop (mm) = 1,000 × run (m) ÷ N

For 1 in N, enter N as the slope. Subtract the size of the drop from the high edge level. Divide the signed drop in mm by ten times the run in metres for the percentage. The angle is the inverse tangent of drop divided by run in the same units.

### Fall over a horizontal run

These ratios are examples. Follow the specification for your surface and drainage layout.

Scroll sideways to see all columns ↔

| Run (m) | 1:40 (mm) | 1:60 (mm) | 1:80 (mm) |
| --- | --- | --- | --- |
| 1.2 | 30 | 20 | 15 |
| 2.4 | 60 | 40 | 30 |
| 3 | 75 | 50 | 37.5 |
| 3.6 | 90 | 60 | 45 |
| 4.8 | 120 | 80 | 60 |
| 6 | 150 | 100 | 75 |

### Worked examples

**A 3 m patio**

At 1 in 60, the drop is 50 mm, about 1.667%.

**Setting out two levels**

Over 4.8 m at 1 in 80, the fall is 60 mm. From a high level of 1,200 mm, the low edge is 1,140 mm.

**Checking an existing slab**

Measure the difference from a level line at both ends. A 60 mm drop over 3 m gives 2% or 1:50.

### From a measured drop to a gradient

Choose Swap and enter the drop. A negative drop reverses the arrow. Zero means the edges are level.

### Common mistakes

**Measuring along the surface**

Take the horizontal distance between the edges.

**Mixing levels**

Measure both ends from the same reference height.

### Frequently asked questions

**How does a patio pitch calculator work?**

It uses the horizontal run and gradient to find the height difference between edges.

**How much fall is 1 in 60 over 3 metres?**

The low edge is 50 mm below the high edge.

**How do I use a paver patio slope calculator?**

Enter the run and the ratio from the paving specification. Add a high level to see the low level.

**Can a patio fall calculator use percentages?**

Yes. Select Percentage and enter the signed grade.

**How do I check an existing concrete slab slope?**

Measure the horizontal run and the vertical drop, then use Swap to calculate the grade.

**Why does patio slope depend on the surface?**

The surface texture and joints affect how water drains. Check the specified fall for the material you’re using.

### Sources

[NIST · Foot to metre conversion ↗](https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors)

[NIST Handbook 133 · Units of length ↗](https://nvlpubs.nist.gov/nistpubs/hb/2012/NIST.HB.133-2013.pdf#page=167)

Last updated 24 December 2026

### Related tools

- [Degrees to radians](https://propersums.co.uk/maths-geometry/degrees-to-radians/)
- [Square inches calculator](https://propersums.co.uk/maths-geometry/square-inches-calculator/)
- [Pounds to stone](https://propersums.co.uk/weight-mass/pounds-to-stone/)
- [Litres to kg](https://propersums.co.uk/weight-mass/litres-to-kg/)

## Water Freezing Time Calculator

`/kitchen-cooking/freezing-time-calculator/`

**Title** How Long Does Water Take to Freeze? | Calculator

**Meta** Estimate how long water takes to freeze in a tray. Enter the water volume and temperatures, then compare cooling time with the time to freeze solid.

Estimate freezing time for an ice tray.

ml per cavity · 20

Cavities · 1

Start · 20

Unit · °C / °F

Freezer (°C) · −18 · +/−

Estimate from · K (W/K) / Tray timing

K (W/K) · 0.10

Time (min) · Use the measured time to freeze solid at these settings.

Use plain water and K for one cavity.

**Total time** 72 min

Illustrative only

Cooling to 0 °C · 10.4 min

Freezing solid · 61.9 min

Total water · 20 ml

Copy · Reset

View reference table ↓

### From liquid water to solid ice

Cooling (s) = m × 4,180 × ln((T − F) ÷ (−F)) ÷ K. Freezing (s) = m × 334,000 ÷ (K × (−F)).

For one cavity, estimate mass m in kg by dividing ml by 1,000. T is the starting temperature and F is the freezer temperature, both in °C. K measures heat transfer in watts per kelvin. Add the two times and divide by 60 for minutes.

### Water at 20 °C in a −18 °C freezer

These are model values in minutes for two example conductances in W/K. They are not measurements.

Scroll sideways to see all columns ↔

| ml per cavity | K = 0.20 (min) | K = 0.10 (min) |
| --- | --- | --- |
| 20 | 36 | 72 |
| 50 | 90 | 181 |
| 100 | 181 | 361 |
| 200 | 361 | 723 |

### Worked examples

**A small ice cube**

At K = 0.10 W/K, 20 ml takes about 72 minutes.

**A larger cavity**

With the same K and temperatures, 100 ml takes about 361 minutes.

**Starting with cold water**

At the same K and freezer setting, 100 ml starting at 5 °C takes about 326 minutes.

### Calibrating with a tray timing

Time a cavity from filling until solid. Enter those temperatures and that volume, then choose Tray timing. The model divides its seconds at K = 1 by your observed seconds. Copy the resulting K into the K field to try another starting temperature with the same tray.

### Common mistakes

**Using the freezer’s wattage**

The appliance rating cannot tell you the heat transfer through one cavity. Airflow and tray material affect K.

**Treating the time as a guarantee**

Water can supercool below 0 °C before ice forms. The estimate assumes steady conditions and gives no food safety advice.

### Frequently asked questions

**How long does it take for water to freeze?**

It depends on the amount in each cavity, the temperatures and how quickly heat escapes.

**How long will it take for water to freeze at −18 °C?**

At −18 °C, the model gives about 72 minutes for 20 ml starting at 20 °C with K = 0.10 W/K.

**How long does water take to freeze in a freezer tray?**

Use the water volume per cavity. More identical cavities increase total volume while the model keeps the same time per cavity.

**When does water start to form ice?**

The model starts freezing at 0 °C. Removing the heat released as ice forms takes more time.

**Why does freezing time change with container shape?**

A shallow tray exposes more surface for heat transfer than a deep, narrow cavity of the same volume.

**How do I calibrate the calculator for my freezer?**

Enter a measured time for the same tray and conditions. Save the estimated K for later calculations.

### Sources

[FAO/INFOODS · Water density ↗](https://www.fao.org/4/ap815e/ap815e.pdf#page=9)

[Ice storage study · Thermal capacity and latent heat, table 2 ↗](https://pmc.ncbi.nlm.nih.gov/articles/PMC11891728/pdf/#page=6)

[NIST · Temperature scales ↗](https://www.nist.gov/pml/owm/si-units-temperature)

Last updated 24 December 2026

### Related tools

- [Grams to ml](https://propersums.co.uk/kitchen-cooking/grams-to-ml/)
- [Pints to litres](https://propersums.co.uk/kitchen-cooking/pints-to-litres/)
- [Ounces to ml](https://propersums.co.uk/kitchen-cooking/ounces-to-ml/)
- [Grams to cups](https://propersums.co.uk/kitchen-cooking/grams-to-cups/)
