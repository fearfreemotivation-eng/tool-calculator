# Batch 3: five new pages

Run `git pull` first and confirm you are on main with a clean working tree. Read AGENTS.md, PRODUCT.md and DESIGN.md. Use the Astro docs MCP and the tailwind-4-docs skill where needed (do not run that skill's scripts or accept any licence), $impeccable for UI and $humanizer for page text.

## Scope

Build one page at a time, in this order:

1. /weight-mass/stones-to-kg/
2. /kitchen-cooking/pints-to-litres/
3. /date-time/half-birthday-calculator/
4. /electrical/amps-to-watts/
5. /date-time/days-until/

Add the /date-time/ and /electrical/ hubs. Update the home page, search, sitemap, About text and internal links. Do not change the logic or page text of the nine existing tools, except to add links. Never link to a page that does not exist.

## Rules for every page

- Match the existing finished pages: same layout and design system, one plain intro sentence, one helper line under the input, no "What this converter does" or "How to use it" sections.
- Guide: a short method with one formula, at most three worked examples, a short reverse conversion where it applies, at most two common mistakes, and the FAQs listed below.
- One compact reference table. No long charts.
- Instant results, Copy and Reset, Swap where there is a reverse direction, 44 px touch targets, a suitable keyboard on phones.
- Static HTML and client-side JavaScript. Table and FAQ text must be in the initial HTML.
- Structured data: WebPage, WebApplication, BreadcrumbList, en-GB. No FAQPage, HowTo or ratings.
- British English. Cover the search intent naturally; exact keyword phrases are not required.
- Put the maths and date logic in src/lib and generate tables and examples from it.
- Keep the ADS_ENABLED flag. No affiliate links.
- Cite only official or primary pages that you have actually opened.

## Page 1: Stones to kilograms

Title: Stones to Kilograms Conversion | Stone and lb to kg
H1: Stones to Kilograms Conversion
Meta: Convert stone and pounds to kg, or enter decimal stone. Compare 10 st 7 lb with 10.7 st, check the UK weight chart and switch back to kilos or stone.

Default 10 st 7 lb. Separate modes for stone plus pounds (two fields) and decimal stone. Kg first, then total pounds and decimal stone. Reverse kg to st and lb; rounding carries 14 lb into the next stone. Whole stones 0 or more, pounds from 0 to under 14. Decimals 0 to 4. Reuse the existing weight logic.

Table (stone = kg): 8 = 50.80; 9 = 57.15; 10 = 63.50; 10 st 7 lb = 66.68; 11 = 69.85; 12 = 76.20; 14 = 88.90; 16 = 101.60; 20 = 127.01.

Fix:
- ST1: the inputs are weight fields.
- ST2: the result is in kg.
- ST3: the guide is about weight only.
- ST4: the table has common UK weights.
- ST5: show 1 st = 14 lb = 6.35029318 kg and kg = (14 × st + lb) × 0.45359237.
- ST6: compare 10.7 st (about 67.95 kg) with 10 st 7 lb (about 66.68 kg).
- ST7: stone to kg works on this page without clicking elsewhere.

FAQs: How do I convert stone to kg? What is the stone to kilo conversion factor? Can I include pounds? How much is 10 st 7 lb in kg? Is 10.7 stone the same as 10 st 7 lb? How do I convert kg back to stone?

Do not repeat text from the other stone pages; link to them.

## Page 2: Pints to litres

Title: Pints to Litres Converter | UK and US Liquid Pints
H1: Pints to Litres Converter
Meta: Convert pints to litres and millilitres. One UK pint is 568.26125 ml. Compare US liquid pints, check milk bottle sizes or convert litres back to pints.

Default 1 UK pint. UK imperial / US liquid switch. Litres and ml together. Presets ½, 1, 2, 4, 6, 8. Decimals 0 to 10. Accept fractions. Reject blank and negative input. Swap keeps the pint type and full precision.

Table (pints = UK litres = US litres): ½ = 0.284130625 = 0.2365882365; 1 = 0.56826125 = 0.473176473; 2 = 1.1365225 = 0.946352946; 4 = 2.273045 = 1.892705892; 6 = 3.4095675 = 2.839058838; 8 = 4.54609 = 3.785411784.

Fix:
- PT1: UK pint is the default.
- PT2: the pint type is chosen and labelled.
- PT3: every table value is a real conversion.
- PT4: the decimals setting changes the main result.
- PT5: examples are UK milk bottles and a half pint.
- PT6: a real Swap, exact in both directions.
- PT7: use "litres"; mention "liters" only for the US measure.

FAQs: What is the UK pint to litre conversion factor? How many litres are in 4 UK pints? Why does the result differ by country? How much is one US liquid pint in litres? How many UK pints are in a litre? How many ml are in half a pint?

## Page 3: Half birthday calculator

Title: Half Birthday Calculator | When Is My Half Birthday?
H1: Calculate Half Birthdays
Meta: Calculate half birthdays by adding six calendar months. See your next date, weekday, days left and how leap years and month ends affect the result.

Inputs: day and month (DD/MM), birth year optional. Show the next half birthday, weekday and days left, using Europe/London dates; 0 means today. With a birth year, also show the first half birthday. Offer a calendar (.ics) download. Reject invalid dates. Do not put the date of birth in the URL or store it.

Rule: add 6 to the month; day = the smaller of the birth day and the last day of the target month. For 29 February use 29 August and say so.

Table (birthday = half birthday): 01/01/2026 = 01/07/2026; 29/02/2024 = 29/08/2024; 31/03/2026 = 30/09/2026; 31/08/2026 = 28/02/2027; 31/08/2027 = 29/02/2028; 25/12/2026 = 25/06/2027.

Fix:
- HB1: there are date fields.
- HB2: the result is a date.
- HB3: the six calendar month rule is explained.
- HB4: month-end and leap year cases are shown.
- HB5: explain 182.5 and 183 days, and why the calendar method differs.
- HB6: show next date, weekday and days left.
- HB7: FAQs are about birthdays only.

FAQs: When is my half birthday? How many days is half a year? What happens with 31 August? What if I was born on 29 February? Is a half birthday always 182 days away? Do I need my birth year?

## Page 4: Amps to watts

Title: Amps to Watts Calculator | UK 230 V, AC and DC
H1: Amps to Watts Calculator
Meta: Convert amperage to watts using volts and power factor. Compare 12 V DC, UK 230 V single-phase and balanced three-phase examples in watts and kW.

Modes: DC, AC single-phase, balanced AC three-phase. Default 5 A, 230 V single-phase, power factor 1, labelled as an example. Show W, kW and, for AC, VA. Volts above 0, amps 0 or more, power factor 0 to 1. If power factor is unknown, show VA only. Reverse watts to amps; disable it at power factor 0. AC values are RMS; three-phase uses line voltage and line current. No fuse or cable selection advice; say so in one line.

Table (230 V single-phase, amps = W at PF 1 = W at PF 0.8): 1 = 230 = 184; 3 = 690 = 552; 5 = 1150 = 920; 10 = 2300 = 1840; 13 = 2990 = 2392; 16 = 3680 = 2944.

Fix:
- AW1: watts always depend on voltage.
- AW2: there is a voltage field.
- AW3: DC, single-phase, three-phase and power factor are selectable.
- AW4: the reverse calculation uses voltage and power factor.
- AW5: the table states 230 V and the power factor.
- AW6: examples are electrical: 12 V × 5 A = 60 W; 230 × 13 = 2990 W; √3 × 400 × 10 × 0.8 ≈ 5542.56 W.
- AW7: explain watts, VA and power factor.

FAQs: How many watts is one amp at 230 V? How do I convert amps to watts? Why does the answer depend on voltage? Can I convert without the power factor? What is 13 amps in watts at 230 V? How does the three-phase calculation work?

## Page 5: Days until

Title: How Many Days Until? UK Date and Time Countdown
H1: How Many Days Until Your Date?
Meta: Count calendar days until any date, Christmas or New Year. Check how long till 12am and see the live hours and minutes left in UK time.

Inputs: date and optional 24-hour time, Europe/London by default with the zone visible. Buttons: next midnight, Christmas, New Year's Day. Show calendar days and the live days/hours/minutes/seconds separately. Today = 0 and says "Today". A past date shows days since. After a holiday, the button moves to next year. Reject a local time that does not exist on the spring clock change; for a repeated autumn time, let the user choose BST or GMT.

Calendar days are the difference between London calendar dates; recalculate the timer from the current time on every tick. Do not write any "days from today" number into static HTML, FAQs or meta text.

Table (counting from 01/01/2027, start day excluded): 02/01/2027 = 1; 14/02/2027 = 44; 01/05/2027 = 120; 25/12/2027 = 358; 31/12/2027 = 364; 01/01/2028 = 365.

Fix:
- DU1: calendar days are shown as their own number.
- DU2: the page answers date-based queries.
- DU3: a time can be entered.
- DU4: the active time zone is labelled.
- DU5: one-tap Christmas, New Year and midnight.
- DU6: today gives a clear "0, today".
- DU7: a worked comparison: 28 to 29 March 2027 is 1 calendar day but 23 hours.

FAQs: How do I count the days until a date? How long is it until 12am? How is the Christmas countdown calculated? Does the count include today? Why can a day last 23 or 25 hours? What does a past date show?

## Testing and report

- Unit tests for every table row, example and edge case, including leap years, month ends, both UK clock changes, midnight rollover and a fixed fake "now".
- Extend the browser check to all 14 tools at 320, 375, 768 and 1440 px.
- Run npm test, npm run build and npm run verify.
- Report: ST1 to DU7 (35 items) marked done or not done with where each is handled, the full text of the five pages, and anything unresolved.
- Do not commit or push.
