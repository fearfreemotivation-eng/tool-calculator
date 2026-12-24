# Batch 6: five new converter pages

Read AGENTS.md, PRODUCT.md and DESIGN.md first. Use the Astro docs MCP if available and the tailwind-4-docs skill where needed (do not run its scripts or accept any licence), $impeccable for UI and $humanizer for page text.

Before you start, run `git status` and confirm you are on the latest `main`. The tree must be clean; this prompt file, if untracked, is the only allowed exception. Otherwise stop and tell me.

## Scope

Build in this order, one at a time:

1. /motoring/mpg-to-km-per-litre/
2. /date-time/exam-extra-time-calculator/
3. /speed-pressure/knots-to-mph/
4. /digital-storage/gigabytes-to-terabytes/
5. /date-time/hebrew-calendar-converter/

Add the /motoring/ and /speed-pressure/ hubs. Update the home page, search, sitemap and internal links. Update the About page and the Date & time hub description so they cover everything on the site, including birth year, patio fall and freezing time. Do not otherwise change existing converter logic or page text, except to add links. Never link to a page that does not exist.

## Rules for every page

- Same layout and design system as the finished pages: one intro sentence, one helper line under the input, no "What this converter does" or "How to use it" sections.
- Guide: a short method with one formula block, at most three worked examples, a reverse calculation where it applies, at most two common mistakes, and the FAQs listed.
- One compact reference table. Instant results, Copy, Reset, Swap where there is a reverse, 44 px touch targets, numeric keypad.
- Static HTML and client-side JavaScript. Table and FAQ text must be in the initial HTML.
- Structured data: WebPage, WebApplication, BreadcrumbList, en-GB. No FAQPage, HowTo or ratings.
- British English. Exact keyword phrases are not required.
- Maths in src/lib; generate tables and examples from it.
- Keep ADS_ENABLED = false. No blank ad gaps, no affiliate links.
- Cite only official or primary pages you have actually opened. If a source disagrees with a number below, stop and report it.

## Page 1: MPG to km/L

Title: MPG to km/L Calculator | UK and US Gallons
H1: MPG to km/L Calculator
Meta: Convert UK or US miles per gallon to kilometres per litre. Compare both results, check litres per 100 km and switch from km/L back to mpg.

Default 40 mpg, UK selected, US toggle. Presets 30, 40, 50. km/L first, then the other gallon's result and L/100 km. Decimals 2 to 6. Reject negatives. Zero gives 0 km/L and L/100 km "undefined".
Method: km/L = mpg × 1.609344 ÷ G, G = 4.54609 (UK) or 3.785411784 (US); L/100 km = 100 ÷ km/L.
Table (mpg = UK / US km/L): 1 = 0.3540/0.4251; 20 = 7.0801/8.5029; 30 = 10.6202/12.7543; 35 = 12.3902/14.8800; 40 = 14.1602/17.0057; 50 = 17.7003/21.2572; 60 = 21.2404/25.5086.
Examples: 40 UK ≈ 14.1602 km/L ≈ 7.0620 L/100 km; 40 US ≈ 17.0057; 15 km/L ≈ 42.3721 UK mpg.
FAQs: How do I convert MPG to km/L? What is 40 UK mpg in km/L? Why is US mpg different from UK mpg? Do kml and kmpl mean kilometres per litre? How do I convert km/L back to mpg? Can I convert miles per gallon to litres per 100 km?
Fix:
- MK1: 40 mpg is never shown as 40 km/L.
- MK2: UK and US gallons can be chosen.
- MK3: correct reverse (15 km/L is not 15 mpg).
- MK4: table has correct values and units.
- MK5: formula shows the mile and gallon factors.
- MK6: unit is written "km/L"; title is about conversion, not fuel cost.
- MK7: UK mileage example first, no fuel price or finance examples.

## Page 2: Exam extra time

Title: Exam Extra Time Calculator | 25% and Finish Time
H1: Extra Time Calculator for Exams
Meta: Add 25% or a custom approved allowance to an exam. See extra minutes, total writing time and your UK finish time, including seconds.

Fields: hours, minutes, approved percentage (default 1 h 30 min, 25%), optional 24-hour start time (example 09:00). Show extra time, total writing time and finish separately in HH:MM:SS. Finish past midnight reads "next day". Apply the percentage once. No rounding by default; tell the user to confirm rounding with their centre. Rest breaks are explained separately and not added. Do not decide eligibility. No names or candidate numbers.
Method: S = 3600h + 60m; E = S × % ÷ 100; finish = start + S + E.
Table (paper → extra → total at 25%): 00:30→00:07:30→00:37:30; 00:45→00:11:15→00:56:15; 01:00→00:15:00→01:15:00; 01:15→00:18:45→01:33:45; 01:30→00:22:30→01:52:30; 02:00→00:30:00→02:30:00; 02:30→00:37:30→03:07:30.
Examples: 09:00, 90 min, 25% → 10:52:30; 13:30, 120 min, 25% → 16:00; 10:00, 45 min, 10% → 10:49:30. Test 23:30, 60 min, 25% → 00:45 next day.
FAQs: How does an exam extra time calculator work? How much is 25% extra time on a 90-minute exam? Can I use a different percentage? What time will my exam finish for 90 minutes plus 25% from 09:00? Do supervised rest breaks count as extra time? Should I round a half minute up?
Fix:
- EX1: no cycles; 90 minutes at 25% is 112.5 minutes.
- EX2: separate hours and minutes.
- EX3: start and finish time.
- EX4: 25% preset.
- EX5: minutes and seconds, rounding explained.
- EX6: approved extra time and rest breaks distinguished (cite JCQ).
- EX7: exam examples and links only; no imperial/metric text.

## Page 3: Knots to mph

Title: Knots to MPH Converter | 50 kts in Miles per Hour
H1: Knots to Miles per Hour Converter
Meta: Convert knots to miles per hour or back. See 50 kts in mph, check common wind speeds and compare mph, km/h and metres per second.

Default 50 knots to mph. Presets 10, 20, 30, 50. km/h and m/s as secondary lines. Decimals 0 to 6 (default 3). Reject negatives and blank. The initial HTML says "50 kts ≈ 57.54 mph".
Method: mph = kn × 1.852 ÷ 1.609344.
Table (kn = mph): 1 = 1.151; 5 = 5.754; 10 = 11.508; 15 = 17.262; 20 = 23.016; 30 = 34.523; 40 = 46.031; 50 = 57.539; 60 = 69.047; 100 = 115.078.
Examples: 50 kn = 92.6 km/h ≈ 57.539 mph; 20 kn wind ≈ 23.016 mph; 60 mph ≈ 52.139 kn.
FAQs: How do I convert knots to miles per hour? What is 50 kts in mph? Is kts the same as knots? Why is "knots per hour" misleading? What is the formula? How do I convert mph back to knots?
Fix:
- KM1: starts in knots.
- KM2: mph is the main result.
- KM3: 50 kts answered directly.
- KM4: table has units.
- KM5: explain nautical mile against road mile.
- KM6: explain kts and "knots per hour".
- KM7: decimals control.

## Page 4: GB to TB

Title: GB to TB Converter | How Many Gigabytes in a Terabyte?
H1: Gigabytes to Terabytes Converter
Meta: Convert gigabytes to terabytes and back. See why 1 TB is 1,000 GB, compare GiB and TiB, and keep small file sizes visible.

State "1 TB = 1,000 GB" first. GB → TB by default, separate GiB → TiB tab. Presets 0.25, 64, 512, 1000, 1024. Exact decimal arithmetic (reuse the existing exact code if suitable); copy gives the exact value; a small non-zero answer is never shown as 0. Keep bits and bytes distinct.
Method: TB = GB ÷ 1000; TiB = GiB ÷ 1024.
Table (GB = TB): 0.25 = 0.00025; 1 = 0.001; 64 = 0.064; 256 = 0.256; 512 = 0.512; 1,000 = 1; 1,024 = 1.024; 2,000 = 2. Binary rows: 512 GiB = 0.5 TiB; 1,024 GiB = 1 TiB.
Examples: 0.25 GB = 0.00025 TB; 1,024 GB = 1.024 TB while 1,024 GiB = 1 TiB; 2.5 TB = 2,500 GB.
FAQs: How many gigabytes are in 1 TB? How do I convert GB to TB? Is 1,024 GB exactly one terabyte? What does "gig to TB" mean? Why does my computer show GiB or a smaller size? How many terabytes is 0.25 GB?
Do not claim every operating system behaves the same way.
Fix:
- GT1: 0.25 GB never shows 0 TB.
- GT2: TB result is first.
- GT3: direct GiB ↔ TiB input and output.
- GT4: reverse target is direct (2 TB gives GB).
- GT5: table shows 1,000 against 1,024.
- GT6: formula shows both divisors.
- GT7: link text makes the difference from other storage tools clear.

## Page 5: Hebrew calendar converter

Title: Hebrew Calendar Converter | Jewish Dates and Years
H1: Hebrew Calendar Converter
Meta: Convert UK dates to Hebrew dates or back. Check the Gregorian range of a Hebrew year, switch to after sunset and find Adar I or Adar II.

Three tabs: Gregorian to Hebrew, Hebrew to Gregorian, Year range. Today in Europe/London. Gregorian entry DD/MM/YYYY; Hebrew entry as separate day, month and year. "Before sunset" is the visible default, "after sunset" is manual (adds one day); do not estimate sunset from location. Reverse shows the daytime date and that it began the previous evening. Offer Adar I and II only in leap years; reject invalid days. State the supported year range and test its edges. Use Intl with en-GB-u-ca-hebrew at UTC noon; if unsupported, say so and keep the static table. No external API.
Table (daytime): 11/09/2026 = 29 Elul 5786; 12/09/2026 = 1 Tishri 5787; 22/12/2026 = 12 Tevet 5787; 08/02/2027 = 1 Adar I 5787; 10/03/2027 = 1 Adar II 5787; 01/10/2027 = 29 Elul 5787; 02/10/2027 = 1 Tishri 5788.
Examples: 11/09/2026 after sunset = 1 Tishri 5787; 1 Adar II 5787 = 10/03/2027, beginning the evening of 9 March; 5787 runs 12/09/2026 to 01/10/2027.
FAQs: How do I convert a date to the Hebrew calendar? Why does one Hebrew year span two civil years? Does the date change at sunset? How do I convert a Hebrew date to a UK date? Why are there two Adars? Which Gregorian dates fall in Hebrew year 5787?
Fix:
- HB1: a real converted date, not the number entered.
- HB2: separate fields and UK date format.
- HB3: reverse conversion.
- HB4: first and last civil date of a Hebrew year.
- HB5: sunset explained.
- HB6: Adar I/II handled, invalid days rejected (5786 offers no Adar II).
- HB7: calendar examples only.

## Testing and report

- Unit tests for every table row, example and edge case (empty, zero, negative, invalid, midnight, leap year, invalid date).
- Extend the browser check to all tools at 320, 375, 768 and 1440 px.
- Run npm test, npm run build, npx astro check and npm run verify.
- Save "Batch 6 Report.md": MK1 to HB7 (35 items) marked done or not done with where each is handled, the full text of the five pages, and anything unresolved.
- Do not commit or push.
