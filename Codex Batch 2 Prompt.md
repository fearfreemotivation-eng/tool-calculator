# Batch 2: four new converter pages

Read AGENTS.md, PRODUCT.md and DESIGN.md first. Use the Astro docs MCP and the tailwind-4-docs skill where needed (do not run that skill's scripts or accept any licence), $impeccable for UI and $humanizer for page text.

## Scope

Build four pages, one at a time. Do not build the buy-to-let mortgage page.

1. /weight-mass/kg-to-stone-and-pounds/
2. /length-height/height-converter/
3. /maths-geometry/degrees-to-radians/
4. /maths-geometry/square-inches-calculator/

Add the /length-height/ and /maths-geometry/ hubs, and update the home page, search, sitemap and internal links. Do not change the converter logic or page text of the five existing pages, except to add links to the new pages. Never link to a page that does not exist.

## Rules for every page

- Match the finished Pounds to Stone page: same layout and design system, one plain intro sentence, one helper line under the input, no "What this converter does" or "How to use it" sections.
- Guide: a short method with one formula, at most three worked examples, a short reverse conversion (where it applies), at most two common mistakes, and the FAQs listed below.
- One compact reference table with the rows listed below. No long charts.
- Instant results, Copy and Reset, Swap where there is a reverse direction, 44 px touch targets, numeric keypad.
- Static HTML and client-side JavaScript. Table and FAQ text must be in the initial HTML.
- Structured data: WebPage, WebApplication, BreadcrumbList, language en-GB. No FAQPage, HowTo or ratings.
- British English. Cover the search intent naturally; exact keyword phrases are not required.
- Put maths in src/lib and generate every table and example from it.
- Keep using the ADS_ENABLED flag. No blank ad gaps, no affiliate links.
- Cite only official or primary pages that you have actually opened.

## Page 1: Kg to stones and pounds

Title: Kg to Stones and Pounds Calculator UK (kg to st lb)
H1: Kg to Stones and Pounds Calculator
Meta: Convert kg to stones and pounds or enter st and lb to get kilos. Check 70 kg, 100 lb, 260 lb and 280 lb with UK weight results.

Default 70 kg. Input modes: kg, lb, and stone plus pounds (two fields). Show stone and pounds first, then total pounds and decimal stone. Decimals selector 0 to 3. Rounding must never show 14 lb left over; carry it to the next stone. Reject negatives.

Table (kg = st and lb): 60 = 9 st 6.28 lb; 65 = 10 st 3.30 lb; 70 = 11 st 0.32 lb; 75 = 11 st 11.35 lb; 80 = 12 st 8.37 lb; 90 = 14 st 2.42 lb; 100 = 15 st 10.46 lb.

Fix:
- KG1: 70 kg must show 11 st 0.32 lb, not only pounds.
- KG2: 280 lb must show 20 st 0 lb.
- KG3: stone to kg needs separate stone and pounds fields.
- KG4: title, default and first result must be kg-first.
- KG5: table has units, and the page answers 100, 260 and 280 lb.
- KG6: examples are about body weight and 14 lb groups only.
- KG7: show one truthful last-updated date.

FAQs: What is 70 kg in stones and pounds? What is 280 lb in stone? How do I convert 260 pounds to stone? What is 100 lb in stone and pounds? How do I convert lbs to stone? How do I convert stones and pounds to kilos?

Do not repeat text from the Pounds to Stone page; link to it instead.

## Page 2: Height converter

Title: Height Converter UK: Feet and Inches to cm
H1: Height Converter in cm, Feet and Inches
Meta: Find your height in centimetres, feet and inches, metres or total inches. Enter 5 ft 10 in or 178 cm and compare exact and rounded results.

Default 178 cm. Modes: cm, metres, total inches, decimal feet, and feet plus inches (two fields together). Accept 5′10″ and 5'10". Inches from 0 to under 12; rounding to 12 carries to the next foot. Reject zero and negative heights.

Table (height = total inches = cm): 5 ft 0 in = 60 = 152.40; 5 ft 4 in = 64 = 162.56; 5 ft 6 in = 66 = 167.64; 5 ft 8 in = 68 = 172.72; 5 ft 10 in = 70 = 177.80; 6 ft 0 in = 72 = 182.88; 6 ft 2 in = 74 = 187.96.

Fix:
- HT1: 178 cm must give a usable result (5 ft 10.08 in, 70.08 in).
- HT2: the user can see and choose the input unit.
- HT3: feet and inches have separate fields.
- HT4: negative heights are rejected.
- HT5: the table shows real human heights.
- HT6: include 5 ft 10 in = 177.8 cm; no unrealistic examples.
- HT7: use "centimetres" and "metres".

Explain that 5.10 ft (155.448 cm) is not 5 ft 10 in (177.8 cm).

FAQs: What is 5 ft 10 in in centimetres? How do I convert my height into inches? What is 178 cm in feet and inches? How do I convert height to centimetres? Is 5.10 ft the same as 5 ft 10 in? How are inches rounded?

## Page 3: Degrees to radians

Title: Deg to Rad Converter (Degrees to Radians) with π
H1: Deg to Rad Converter (Degrees to Radians)
Meta: Convert degrees to radians in exact multiples of π and decimals. See why 10° equals π/18, check common angles or switch from radians to degrees.

Default 10°. Show the exact π fraction and the decimal together. Decimals selector 0 to 10. Presets 30, 45, 90, 180, 360. Reverse direction accepts inputs such as π/2 and pi/2. Keep negative angles and angles over 360°. Reject a zero denominator.

Table (degrees = exact = decimal): 0 = 0 = 0; 10 = π/18 = 0.174533; 30 = π/6 = 0.523599; 45 = π/4 = 0.785398; 60 = π/3 = 1.047198; 90 = π/2 = 1.570796; 180 = π = 3.141593; 360 = 2π = 6.283185.

Fix:
- DR1: 100° must be 5π/9 (about 1.745329), in the table and the converter.
- DR2: the decimals setting applies to every output.
- DR3: the exact π answer is visible in the result.
- DR4: show rad = degrees × π ÷ 180, not a generic formula.
- DR5: examples use real angles (10, −45, 450) and the table has standard angles.
- DR6: a real Swap with π input.
- DR7: no mention of imperial or metric.

FAQs: What is 10 degrees in radians in terms of π? What is the degrees to radians formula? Why does the formula use 180? How are negative angles handled? Can it show exact π values? How do I convert π/2 back to degrees?

## Page 4: Square inches calculator

Title: Square Inches Calculator: How to Calculate Area
H1: Square Inches Calculator
Meta: Calculate square inches from length and width, a circle diameter or a triangle. Use mm, cm, inches or feet and see the area per piece and total.

Choose the shape first, above the fields. Rectangle (default 24 × 12 in), circle (diameter only), triangle (base and perpendicular height). Units in, ft, yd, mm, cm, m for each side. Quantity is a positive whole number. Show a small diagram, area per piece and total in in², cm², ft² and m². Reject zero and negative sizes.

Table (size in inches = in² = ft²): 3 × 4 = 12 = 1/12; 6 × 6 = 36 = 0.25; 8 × 10 = 80 = 5/9; 10 × 12 = 120 = 5/6; 12 × 12 = 144 = 1; 24 × 12 = 288 = 2; 24 × 36 = 864 = 6.

Fix:
- SQ1: the table states both length and width.
- SQ2: no perimeter for a triangle that only has base and height.
- SQ3: each shape shows its own formula.
- SQ4: examples are real items (panel, tile, round top).
- SQ5: circle mode shows only the diameter field.
- SQ6: mm input and cm² output.
- SQ7: shape choice is at the top and visible on a phone without long scrolling.

Examples: 600 × 300 mm is about 279.00 in²; a 12 in diameter circle is about 113.10 in².

FAQs: How do I calculate square inches? How do I calculate square inches for a circle? How do I work out square inches from mm? How many square inches are in a square foot? How do I total several pieces? What is the difference between inches and square inches?

## Testing and report

- Add unit tests for every table row, example and edge case above (empty, zero, negative, invalid, rounding carry).
- Extend the browser check to all nine tools at 320, 375, 768 and 1440 px.
- Run npm test, npm run build and npm run verify.
- Report: a list of KG1 to SQ7 (28 items) marked done or not done with where each is handled, the full text of the four pages, and anything unresolved.
- Do not commit or push.
