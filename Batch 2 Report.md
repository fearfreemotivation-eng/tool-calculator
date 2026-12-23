# Batch 2 converter report

The four new tools use the static route in `src/pages/[category]/[slug].astro`. Their titles, descriptions, headings and initial values come from `src/measureTools.ts`. The two hubs, home cards, category links, search results, related tools and sitemap use the published entries in `src/config.ts`.

## Acceptance checks

Implementation paths below are relative to `src/`. The shared calculator controls are in `components/Measure.astro`, the input and clipboard handlers are in `lib/measureClient.ts`, and the guides are in `lib/measureGuides.ts`.

| Check | Status | Where to check |
|---|---|---|
| KG1 | Done | `lib/weight.ts` returns 11 st 0.32 lb for 70 kg. |
| KG2 | Done | `mixedWeight` in `lib/weight.ts` returns 20 st 0 lb for 280 lb. |
| KG3 | Done | The st mode in `lib/readings.ts` labels separate stone and pound fields. |
| KG4 | Done | `measureTools.ts` sets the kg title and 70 kg default. The main result in `lib/weight.ts` shows stones and pounds first. |
| KG5 | Done | `weightTable` has units. The weight FAQs cover 100, 260 and 280 lb. |
| KG6 | Done | The weight examples cover scale readings and groups of 14 lb. |
| KG7 | Done | The shared route renders one date from `config.ts` and uses it for WebPage dateModified. |
| HT1 | Done | `lib/height.ts` gives 5 ft 10.08 in and 70.08 in for 178 cm. |
| HT2 | Done | The Input unit menu uses all five height modes in `lib/readings.ts`. |
| HT3 | Done | The pair mode shows separate fields. `heightPair` accepts both forms of foot and inch marks. |
| HT4 | Done | `positive` in `lib/measure.ts` and `feetInches` in `lib/height.ts` validate the height. |
| HT5 | Done | `heightTable` spans 5 ft 0 in to 6 ft 2 in. |
| HT6 | Done | Height examples and FAQs show 5 ft 10 in = 177.8 cm and explain 5.10 ft. |
| HT7 | Done | The height menu, guide and table use centimetres and metres. |
| DR1 | Done | `radians` and `angleTable` in `lib/angle.ts` include 100° = 5π/9 ≈ 1.745329 rad. |
| DR2 | Done | `angle` passes the selected precision to each decimal output in both directions. Exact fractions stay exact. |
| DR3 | Done | `components/Answer.astro` shows the exact fraction above the decimal. |
| DR4 | Done | The angle guide opens with rad = degrees × π ÷ 180. |
| DR5 | Done | The angle examples cover 10°, −45° and 450°. The reference table includes the standard angles. |
| DR6 | Done | Swap uses `degrees` in `lib/angle.ts` for π and pi input and checks the denominator. |
| DR7 | Done | The angle guide and controls use degrees and radians throughout. |
| SQ1 | Done | `areaTable` in `lib/area.ts` lists length × width in inches. |
| SQ2 | Done | `squareInches` uses base and perpendicular height for triangle area. No perimeter is inferred. |
| SQ3 | Done | `formulas` in `lib/area.ts` supplies the formula beside the diagram for each shape. |
| SQ4 | Done | The area examples cover a panel, tile and round top. |
| SQ5 | Done | The circle mode in `lib/readings.ts` hides the second dimension and `lib/area.ts` ignores it. |
| SQ6 | Done | `lengths` accepts mm for either dimension. `areas` supplies cm² per piece and in total. |
| SQ7 | Done | Shape is the first control in `components/Measure.astro`, above the dimensions. |

## Verification and limits

- `npm test` passed all 129 tests. The 54 new tests in `tests/measure.test.ts` cover the reference rows, examples, rounding, invalid entries and reverse calculations.
- `npm run build` generated 20 static HTML pages. The sitemap contains 19 public pages and excludes the 404 page.
- `npm run verify` passed for all nine calculators at 320, 360, 375, 768, 1366 and 1440 CSS pixels. All 29 internal destinations resolved. No page or console errors appeared. The verification script now starts and stops its own local Astro preview of the build.
- `astro check` reported zero errors, warnings or hints. The five existing headings matched the previous build.
- Additional Chromium checks covered home search by each new tool name, the static HTML table and FAQ counts, one date per tool, touch emulation, diagram changes and the π and slash buttons. All four pages fit a 360 px viewport at 200% text size without horizontal page scrolling.
- Verification used the installed Chromium headless shell build 1254 through `CHROMIUM_PATH` because Playwright's expected build 1260 was absent. `SKIP_SCREENSHOTS=1` kept existing screenshot files unchanged. Separate 320 px captures were reviewed. Physical devices, Firefox, Safari and screen readers remain unverified.
- No ad switch existed in the checkout. `ADS_ENABLED` now defaults to false so empty slots take up no space. Live ads were not tested. The existing placeholder site name, domain and contact address remain unchanged.
- DR1 explicitly requires the 100° row, so the angle table has nine rows. Copy uses the main displayed answer, including units. For area this is total square inches.
- Astro docs MCP was unavailable. The official Astro guides were consulted directly. No Tailwind skill scripts were run and no licence was accepted.
- No buy-to-let calculator was added. No commit, push or deployment was made.

## Full page text

Each transcript includes the title, meta description, default calculator, all FAQs expanded, the reference table, sources, and related links. Alternative input labels, hints and formulae follow each page. Shared navigation appears once.

### Shared header and footer

```text
SITE_NAME
Weight & mass
Kitchen & cooking
Length & height
Maths & geometry
Temperature
SITE_NAME

United Kingdom · English

Weight & mass
Kitchen & cooking
Length & height
Maths & geometry
Temperature
About
Privacy
Contact
Terms
```

### Kg to Stones and Pounds Calculator

`/weight-mass/kg-to-stone-and-pounds/`

**Title** Kg to Stones and Pounds Calculator UK (kg to st lb)

**Meta description** Convert kg to stones and pounds or enter st and lb to get kilos. Check 70 kg, 100 lb, 260 lb and 280 lb with UK weight results.

```text
Home
Weight & mass
Kg to stones and pounds
Kg to Stones and Pounds Calculator

Convert a weight in kilos to stones and pounds.

Input unit Kilograms (kg)
Decimals 2
Kilograms (kg)
70
Swap direction

Use a decimal point for part of a kilogram.

Result
Copy
11 st 0.32 lb
154.32 lb total · 11.02 st

Reset
View reference table ↓
From kilos to stones and pounds

Pounds = kilograms ÷ 0.45359237. Count one stone for each full group of 14 lb. The pounds left over go after the stone figure.

Body weights in stones and pounds

The second column shows the remaining pounds to two decimal places.

Pounds to stone converter (/weight-mass/pounds-to-stone/)

Kilograms (kg)   Stones and pounds (st lb)
60   9 st 6.28 lb
65   10 st 3.30 lb
70   11 st 0.32 lb
75   11 st 11.35 lb
80   12 st 8.37 lb
90   14 st 2.42 lb
100   15 st 10.46 lb
Back to kilograms

Multiply the stone figure by 14, add the spare pounds and multiply the total by 0.45359237. Keep the pounds separate from the stone figure when you enter them.

Worked examples
If your scales read 65 kg, your weight is about 10 st 3.3 lb.
At 80 kg, you have 12 full groups of 14 lb. That gives about 12 st 8.37 lb.
Frequently asked questions
What is 70 kg in stones and pounds?

70 kg is about 11 st 0.32 lb.

What is 280 lb in stone?

280 lb makes 20 full groups of 14 lb, so the result is 20 st 0 lb.

How do I convert 260 pounds to stone?

18 stone accounts for 252 lb. The remaining 8 lb brings the reading to 18 st 8 lb.

What is 100 lb in stone and pounds?

A weight of 100 lb comes to 7 st 2 lb.

How do I convert lbs to stone?

Choose Pounds (lb) and enter the full weight. Each set of 14 pounds counts as one stone.

How do I convert stones and pounds to kilos?

Choose Stones and pounds, then enter the two numbers separately. Use zero in the pounds field for an exact number of stone.

Sources
NIST · Conversion factors by unit ↗ (https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)

Last updated 23 December 2026

Related tools
Pounds to stone
→
Litres to kg
→
Ounces to grams
→
Grams to ml
→
Fahrenheit to kelvin
→
Height converter
→
Degrees to radians
→
Square inches calculator
→
```

#### Calculator options

- Decimals — 0, 1, 2, 3
- Kilograms (kg) — Kilograms (kg). Use a decimal point for part of a kilogram.
- Pounds (lb) — Pounds (lb). Use a decimal point for part of a pound.
- Stones and pounds — Stone (st), Pounds (lb). Enter the pounds left over after counting whole stones.

### Height Converter in cm, Feet and Inches

`/length-height/height-converter/`

**Title** Height Converter UK: Feet and Inches to cm

**Meta description** Find your height in centimetres, feet and inches, metres or total inches. Enter 5 ft 10 in or 178 cm and compare exact and rounded results.

```text
Home
Length & height
Height converter
Height Converter in cm, Feet and Inches

Check your height in feet, inches and centimetres.

Input unit Centimetres (cm)
Centimetres (cm)
178
Swap direction

You can also paste a height such as 5′10″.

Result
Copy
5 ft 10.08 in
178 cm · 70.08 in · 1.78 m · 5.8399 ft · Nearest inch: 70 in

Reset
View reference table ↓
Height in centimetres

Centimetres = (feet × 12 + inches) × 2.54. Measure barefoot with your back against a wall.

Height comparison

Read across to find the total inches and the equivalent in centimetres.

Height   Total inches   Centimetres
5 ft 0 in   60   152.40
5 ft 4 in   64   162.56
5 ft 6 in   66   167.64
5 ft 8 in   68   172.72
5 ft 10 in   70   177.80
6 ft 0 in   72   182.88
6 ft 2 in   74   187.96
From centimetres to feet

Divide the centimetres by 2.54 to get inches. Count each full set of 12 inches as a foot. Round only once, at the end.

Worked examples
A height of 5 ft 10 in is 70 inches, so 5 ft 10 in = 177.8 cm.
If a form asks for whole inches, round 70.08 in to 70 in for a height of 178 cm.
Frequently asked questions
What is 5 ft 10 in in centimetres?

It’s exactly 177.8 centimetres.

How do I convert my height into inches?

Multiply your height in feet by 12 and add the inches. If you measured in centimetres, divide by 2.54.

What is 178 cm in feet and inches?

178 cm is about 5 ft 10.08 in.

How do I convert height to centimetres?

Multiply total inches by 2.54, or multiply metres by 100.

Is 5.10 ft the same as 5 ft 10 in?

No. The .10 in 5.10 ft means a tenth of a foot. That makes 155.448 cm, while 5 ft 10 in is 177.8 cm.

How are inches rounded?

The result shows up to two decimal places. If the inches round to 12, the calculator adds a foot and shows zero inches.

Sources
NIST · Conversion factors by unit ↗ (https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)

Last updated 23 December 2026

Related tools
Pounds to stone
→
Litres to kg
→
Ounces to grams
→
Grams to ml
→
Fahrenheit to kelvin
→
Kg to stones and pounds
→
Degrees to radians
→
Square inches calculator
→
```

#### Calculator options

- Centimetres (cm) — Centimetres (cm). You can also paste a height such as 5′10″.
- Metres (m) — Metres (m). You can also paste a height such as 5′10″.
- Total inches — Total inches. You can also paste a height such as 5′10″.
- Decimal feet — Decimal feet. You can also paste a height such as 5′10″.
- Feet and inches — Feet (ft), Inches (in). Enter fewer than 12 inches.

### Deg to Rad Converter (Degrees to Radians)

`/maths-geometry/degrees-to-radians/`

**Title** Deg to Rad Converter (Degrees to Radians) with π

**Meta description** Convert degrees to radians in exact multiples of π and decimals. See why 10° equals π/18, check common angles or switch from radians to degrees.

```text
Home
Maths & geometry
Degrees to radians
Deg to Rad Converter (Degrees to Radians)

See the exact angle in radians and its decimal value.

Input unit Degrees (°)
Decimals 6
Degrees
10
Change sign
Swap direction

Negative angles and full turns are fine.

Result
Copy
π/18 rad
Decimal: 0.174533 rad

30°
45°
90°
180°
360°
Reset
View reference table ↓
Degrees to radians

rad = degrees × π ÷ 180. Reduce the fraction before multiplying by π to keep the answer exact.

Common angles

The last column rounds radians to six decimal places.

Degrees   Exact (rad)   Decimal (rad)
0°   0   0
10°   π/18   0.174533
30°   π/6   0.523599
45°   π/4   0.785398
60°   π/3   1.047198
90°   π/2   1.570796
100°   5π/9   1.745329
180°   π   3.141593
360°   2π   6.283185
Radians to degrees

Multiply by 180 and divide by π. Use Swap to enter a decimal or a fraction such as pi/2.

Worked examples
10° = π/18 rad, about 0.174533 rad.
−45° = −π/4 rad, about −0.785398 rad.
450° = 5π/2 rad, about 7.853982 rad.
Frequently asked questions
What is 10 degrees in radians in terms of π?

10° is π/18 radians because 10 and 180 share a factor of 10.

What is the degrees to radians formula?

Multiply the angle in degrees by π and divide by 180.

Why does the formula use 180?

A half turn measures 180° or π radians. Dividing by 180 gives the fraction of a half turn.

How are negative angles handled?

The sign stays the same. A turn of −45° is −π/4 radians.

Can it show exact π values?

Yes. For 100°, the exact result is 5π/9 radians. Changing the decimal places leaves the fraction intact.

How do I convert π/2 back to degrees?

Choose Radians and enter π/2. The two factors of π cancel, leaving 90°.

Sources
NIST · Conversion factors by unit ↗ (https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)

Last updated 23 December 2026

Related tools
Pounds to stone
→
Litres to kg
→
Ounces to grams
→
Grams to ml
→
Fahrenheit to kelvin
→
Kg to stones and pounds
→
Height converter
→
Square inches calculator
→
```

#### Calculator options

- Decimals — 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10
- Degrees (°) — Degrees. Negative angles and full turns are fine.
- Radians (rad) — Radians. Enter a decimal or a fraction such as π/2.

### Square Inches Calculator

`/maths-geometry/square-inches-calculator/`

**Title** Square Inches Calculator: How to Calculate Area

**Meta description** Calculate square inches from length and width, a circle diameter or a triangle. Use mm, cm, inches or feet and see the area per piece and total.

```text
Home
Maths & geometry
Square inches calculator
Square Inches Calculator

Find the area of one piece or a whole batch.

Shape Rectangle
Quantity
1
Length
24
in
Width
12
in

Select a unit for each side.

Total area
Copy
288 in²
Total: 1858.06 cm² · 2 ft² · 0.185806 m²
Per piece: 288 in² · 1858.06 cm² · 2 ft² · 0.185806 m²

Area = length × width
Reset
View reference table ↓
Area in square inches

For a rectangle, area = length × width. Convert both sides to inches first. For a triangle, measure the height at right angles to the base.

Rectangle sizes

Both dimensions are in inches. The area is for one piece.

Length × width (in)   Area (in²)   Area (ft²)
3 × 4   12   1/12
6 × 6   36   0.25
8 × 10   80   5/9
10 × 12   120   5/6
12 × 12   144   1
24 × 12   288   2
24 × 36   864   6
Worked examples
A 24 × 12 in panel covers 288 in².
A 600 × 300 mm tile covers about 279.00 in².
A round top with a 12 in diameter covers about 113.10 in².
Frequently asked questions
How do I calculate square inches?

For a rectangular piece, multiply its length in inches by its width in inches.

How do I calculate square inches for a circle?

Halve the diameter to find the radius in inches. Square the radius and multiply by π.

How do I work out square inches from mm?

Divide each measurement in millimetres by 25.4 before calculating the area, or choose mm beside each field.

How many square inches are in a square foot?

A square foot measures 12 inches on each side, giving 144 square inches.

How do I total several pieces?

Enter the number of identical pieces in Quantity. For different sizes, calculate each group separately and add the totals.

What is the difference between inches and square inches?

Inches measure length. Square inches measure how much surface a shape covers.

Sources
NASA Glenn · Area of common shapes ↗ (https://www.grc.nasa.gov/www/k-12/airplane/area.html)
NIST · Conversion factors by unit ↗ (https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)

Last updated 23 December 2026

Related tools
Pounds to stone
→
Litres to kg
→
Ounces to grams
→
Grams to ml
→
Fahrenheit to kelvin
→
Kg to stones and pounds
→
Height converter
→
Degrees to radians
→
```

#### Calculator options

- Units for either dimension — in, ft, yd, mm, cm, m
- Rectangle — Length, Width. Select a unit for each side. Area = length × width
- Circle — Diameter. Measure across the centre of the circle. Area = π × (diameter ÷ 2)²
- Triangle — Base, Height. Measure height at right angles to the base. Area = base × perpendicular height ÷ 2

