# Batch 6 report

Five tools and the Motoring and Speed & pressure hubs were added. The home page, About and Date & time descriptions have been updated. The registry in `src/config.ts` and `src/newTools.ts` supplies search, navigation, related links and the sitemap. Existing converter calculations and guide text are unchanged. ADS_ENABLED remains false.

## Verification

- `npm test` passed 298 tests in six files. The new suite in `tests/batch6.test.ts` checks all 41 table rows, examples, invalid entries, exact storage values, seconds, midnight, leap months, sunset and calendar limits.
- `npm run build` generated 45 pages. `npx astro check` checked 74 files with no errors, warnings or hints.
- `npm run verify` passed for all 29 tools in installed Chrome at 320, 360, 375, 768, 1366 and 1440 px. All 74 internal destinations resolved with zero console or page errors. The simulated unsupported-calendar check also passed.
- The browser clock was fixed at 28 March 2027, 12:00 UTC. The calendar opened on 19 Adar II 5787. The default calendar text below comes from the 24 December 2026 build. The date refreshes in the browser.

## Source checks

- The [Weights and Measures Act 1985](https://www.legislation.gov.uk/ukpga/1985/72/schedule/1) gives 4.54609 litres per imperial gallon. [NIST Handbook 133](https://nvlpubs.nist.gov/nistpubs/hb/2012/NIST.HB.133-2013.pdf#page=167) defines the US gallon as 231 cubic inches. At 2.54 cm per inch this is 3.785411784 litres.
- [NIST](https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors) gives 1.609344 km per international mile. [NOAA](https://oceanservice.noaa.gov/facts/nautical-mile-knot.html) gives 1.852 km per nautical mile and one nautical mile per hour per knot.
- [JCQ supplementary guidance](https://www.jcq.org.uk/knowledge-hub/supplementary-guidance-aara/) distinguishes supervised rest breaks and approved extra time. The tool makes no decision on eligibility or centre rounding.
- [NIST binary prefixes](https://physics.nist.gov/cuu/Units/binary.html) distinguish successive powers of 1,024 from decimal steps of 1,000.
- [Hebcal for 5787](https://www.hebcal.com/holidays/2026-2027) and [5788](https://www.hebcal.com/holidays/2027-2028) confirm the new-year evenings. All seven supplied daytime dates agree with the requested Intl calendar. No runtime requests to a calendar service are made.

## Decisions and limitations

- The fuel page uses four decimals initially. The storage page starts at 1,000 GB. Storage Copy keeps the exact ungrouped amount with its unit. Both unit systems have direct reverse conversions.
- The exam page starts at 09:00. Clearing that time leaves the allowance and writing time available. It accepts minutes over 59 and positive paper durations only. A custom percentage can produce fractional seconds, which are retained. The finish assumes a continuous sitting on a UK clock, without breaks or a clock change. The exam page links to JCQ and omits unrelated tool recommendations.
- Calendar support covers complete Hebrew years 5700 to 5900, corresponding to daytime dates 14/09/1939 through 11/09/2140. Before sunset is the default. After sunset advances one civil day manually. An unsupported Hebrew calendar leaves the static table in place.
- Physical mobile devices and other browser engines were not tested. The Astro MCP was unavailable. Existing project styles were reused without running Tailwind documentation scripts or accepting a licence. The UI and prose were reviewed using Impeccable and Humanizer guidance.
- Local main matched GitHub before work began. The prompt was the sole untracked exception and remains untouched. Nothing was committed or pushed.

## Checklist

Module names refer to `src/lib` unless a different path is shown. Shared controls are in `src/components/LiveTool.astro`, with interaction in `liveClient.ts` and `batch6Client.ts`.

| Item | Status | Requirement | Implementation |
| --- | --- | --- | --- |
| MK1 | Done | 40 mpg is never shown as 40 km/L. | mpg.ts · efficiency and default result |
| MK2 | Done | UK and US gallons can be chosen. | mpg.ts · gallon selector |
| MK3 | Done | correct reverse (15 km/L is not 15 mpg). | mpg.ts · mileage and Swap |
| MK4 | Done | table has correct values and units. | mpg.ts · table |
| MK5 | Done | formula shows the mile and gallon factors. | mpg.ts · formula and first paragraph |
| MK6 | Done | unit is written "km/L"; title is about conversion, not fuel cost. | src/newTools.ts and mpg.ts main |
| MK7 | Done | UK mileage example first, no fuel price or finance examples. | mpg.ts · worked examples |
| EX1 | Done | no cycles; 90 minutes at 25% is 112.5 minutes. | exam.ts · timing |
| EX2 | Done | separate hours and minutes. | exam.ts · hours and minutes fields |
| EX3 | Done | start and finish time. | exam.ts · duration and start |
| EX4 | Done | 25% preset. | exam.ts preset and liveClient.ts rate handling |
| EX5 | Done | minutes and seconds, rounding explained. | exam.ts · exact fractions, guide and FAQ |
| EX6 | Done | approved extra time and rest breaks distinguished (cite JCQ). | exam.ts · Common mistakes and JCQ link |
| EX7 | Done | exam examples and links only; no imperial/metric text. | exam.ts guide and shared route link filter |
| KM1 | Done | starts in knots. | knots.ts · default input |
| KM2 | Done | mph is the main result. | knots.ts · main and detail |
| KM3 | Done | 50 kts answered directly. | knots.ts · opening method |
| KM4 | Done | table has units. | knots.ts · table |
| KM5 | Done | explain nautical mile against road mile. | knots.ts · method and sources |
| KM6 | Done | explain kts and "knots per hour". | knots.ts · FAQ and Common mistakes |
| KM7 | Done | decimals control. | knots.ts · places and calculate |
| GT1 | Done | 0.25 GB never shows 0 TB. | terabytes.ts · exact division |
| GT2 | Done | TB result is first. | terabytes.ts · decimal default |
| GT3 | Done | direct GiB ↔ TiB input and output. | terabytes.ts · binary mode and shared tabs |
| GT4 | Done | reverse target is direct (2 TB gives GB). | terabytes.ts · multiplication on Swap |
| GT5 | Done | table shows 1,000 against 1,024. | terabytes.ts · decimal and binary rows |
| GT6 | Done | formula shows both divisors. | terabytes.ts · formula |
| GT7 | Done | link text makes the difference from other storage tools clear. | src/newTools.ts, src/components/Tools.astro and storage links |
| HB1 | Done | a real converted date, not the number entered. | hebrewDates.ts · parts and toHebrew |
| HB2 | Done | separate fields and UK date format. | hebrew.ts · fields and UK format |
| HB3 | Done | reverse conversion. | hebrewDates.ts · toGregorian |
| HB4 | Done | first and last civil date of a Hebrew year. | hebrewDates.ts · boundary and yearRange |
| HB5 | Done | sunset explained. | hebrew.ts · sunset field, guide and FAQ |
| HB6 | Done | Adar I/II handled, invalid days rejected (5786 offers no Adar II). | hebrewDates.ts · months and validation, batch6Client.ts month menu |
| HB7 | Done | calendar examples only. | hebrew.ts · worked examples |

## Full page text

The following includes the metadata, calculator text, defaults, complete guide, reference table, FAQs, sources and related links. Shared navigation and footer are omitted. Copy feedback reads “Copied” or “Select the result to copy it manually.” The shared fallback reads “Enable JavaScript for live results.”

## MPG to km/L Calculator

`/motoring/mpg-to-km-per-litre/`

**Title** MPG to km/L Calculator | UK and US Gallons

**Meta** Convert UK or US miles per gallon to kilometres per litre. Compare both results, check litres per 100 km and switch from km/L back to mpg.

Compare UK and US mileage in kilometres per litre.

Gallon · UK imperial / US liquid

Decimals · 2 to 6 (default 4)

Miles per gallon (mpg) · 40

Swap direction · Kilometres per litre (km/L)

30 · 40 · 50

Choose the gallon used in your mileage figure.

**Result** 14.1602 km/L

US · 17.0057 km/L

UK · 7.0620 L/100 km

Copy · Reset

View reference table ↓

### From miles per gallon to kilometres per litre

km/L = mpg × 1.609344 ÷ litres per gallon

One mile is 1.609344 km. Divide by 4.54609 for a UK gallon or 3.785411784 for a US liquid gallon. Divide 100 by the km/L result for litres per 100 km.

### UK and US mileage compared

Each row starts with the same mpg reading. The columns use different gallon sizes.

Scroll sideways to see all columns ↔

| mpg | UK km/L | US km/L |
| --- | --- | --- |
| 1 | 0.3540 | 0.4251 |
| 20 | 7.0801 | 8.5029 |
| 30 | 10.6202 | 12.7543 |
| 35 | 12.3902 | 14.8800 |
| 40 | 14.1602 | 17.0057 |
| 50 | 17.7003 | 21.2572 |
| 60 | 21.2404 | 25.5086 |

### Worked examples

**40 UK mpg**

A UK mileage figure of 40 mpg gives about 14.1602 km/L, or 7.0620 L/100 km.

**40 US mpg**

A US specification of 40 mpg gives about 17.0057 km/L.

**A reading of 15 km/L**

On the UK scale that works out to about 42.3721 mpg.

### From km/L back to mpg

Multiply kilometres per litre by the litres in your gallon, then divide by 1.609344.

### Common mistakes

**Comparing different gallons**

Check the units on an imported car’s display before comparing it with a UK brochure.

**Reading consumption backwards**

Higher km/L means you travel further on a litre. Lower L/100 km means you use less fuel over the same distance.

### Frequently asked questions

**How do I convert MPG to km/L?**

Multiply mpg by the distance in kilometres per mile, then divide by the volume of the gallon in litres.

**What is 40 UK mpg in km/L?**

It’s about 14.1602 km/L.

**Why is US mpg different from UK mpg?**

A US gallon holds less fuel than a UK gallon. The same car therefore travels fewer miles per US gallon.

**Do kml and kmpl mean kilometres per litre?**

Yes. Both are informal ways of writing km/L.

**How do I convert km/L back to mpg?**

Choose your gallon and use Swap to enter kilometres per litre.

**Can I convert miles per gallon to litres per 100 km?**

Yes. The calculator shows consumption for the selected gallon. At zero km/L, division by zero makes this figure undefined.

### Sources

[Weights and Measures Act 1985 · Schedule 1 ↗](https://www.legislation.gov.uk/ukpga/1985/72/schedule/1)

[NIST · International mile ↗](https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors)

[NIST Handbook 133 · US gallons and inches ↗](https://nvlpubs.nist.gov/nistpubs/hb/2012/NIST.HB.133-2013.pdf#page=167)

Last updated 24 December 2026

## Extra Time Calculator for Exams

`/date-time/exam-extra-time-calculator/`

**Title** Exam Extra Time Calculator | 25% and Finish Time

**Meta** Add 25% or a custom approved allowance to an exam. See extra minutes, total writing time and your UK finish time, including seconds.

Find your writing time and UK exam finish time.

Hours · 1

Minutes · 30

Approved % · 25

Start (optional) · 09:00

25%

Use the original paper length and your approved percentage.

**Extra time** 00:22:30

Writing time · 01:52:30

UK finish · 10:52:30

22.5 extra minutes · 112.5 minutes total

Copy · Reset

View reference table ↓

### Adding an approved allowance

Extra seconds = (3,600 × hours + 60 × minutes) × approved percentage ÷ 100

Add the extra seconds to the original paper time once. Add that total to your UK start time for the finish. Confirm any rounding with your exam centre.

### Extra writing time at 25%

The first column shows hours and minutes. The other columns include seconds.

Scroll sideways to see all columns ↔

| Paper (h:mm) | Extra (25%) | Writing time |
| --- | --- | --- |
| 00:30 | 00:07:30 | 00:37:30 |
| 00:45 | 00:11:15 | 00:56:15 |
| 01:00 | 00:15:00 | 01:15:00 |
| 01:15 | 00:18:45 | 01:33:45 |
| 01:30 | 00:22:30 | 01:52:30 |
| 02:00 | 00:30:00 | 02:30:00 |
| 02:30 | 00:37:30 | 03:07:30 |

### Worked examples

**A 90-minute morning paper**

Starting at 09:00 with 25% extra gives 112.5 minutes of writing time. You finish at 10:52:30.

**A two-hour afternoon paper**

From 13:30, an extra 25% on 120 minutes takes you to 16:00:00.

**A 45-minute paper**

Starting at 10:00 with 10% extra gives a finish of 10:49:30.

### Common mistakes

**Counting supervised rest breaks as writing time**

JCQ treats supervised rest breaks separately. This finish time excludes breaks. Ask your centre how it will record them.

**Applying the percentage twice**

Use the standard paper length, even if your timetable already shows an adjusted finish.

### Frequently asked questions

**How does an exam extra time calculator work?**

It takes the approved percentage of the paper length and adds that allowance to your writing time.

**How much is 25% extra time on a 90-minute exam?**

22.5 minutes, or 22 minutes and 30 seconds.

**Can I use a different percentage?**

Yes. Enter the percentage approved by your centre. This tool cannot decide eligibility.

**What time will my exam finish for 90 minutes plus 25% from 09:00?**

Your finish is 10:52:30 before any separate breaks.

**Do supervised rest breaks count as extra time?**

No. A supervised pause does not give you extra writing time.

**Should I round a half minute up?**

Keep the seconds until you’ve checked your centre’s rounding instructions.

### Sources

[JCQ · Access arrangements and reasonable adjustments ↗](https://www.jcq.org.uk/knowledge-hub/supplementary-guidance-aara/)

Last updated 24 December 2026

## Knots to Miles per Hour Converter

`/speed-pressure/knots-to-mph/`

**Title** Knots to MPH Converter | 50 kts in Miles per Hour

**Meta** Convert knots to miles per hour or back. See 50 kts in mph, check common wind speeds and compare mph, km/h and metres per second.

Check a wind or travel speed in miles per hour.

Decimals · 0 to 6 (default 3)

Knots (kn) · 50

Swap direction · Miles per hour (mph)

10 · 20 · 30 · 50

Enter a speed of zero or more.

**Result** 57.539 mph

92.6 km/h

25.722 m/s

Copy · Reset

View reference table ↓

### Nautical miles and road miles

mph = kn × 1.852 ÷ 1.609344

50 kts ≈ 57.54 mph. A knot is one nautical mile per hour. A nautical mile covers 1.852 km and a road mile covers 1.609344 km.

### Wind speeds in knots and mph

The right column gives miles per hour rounded to three decimal places.

Scroll sideways to see all columns ↔

| Knots (kn) | Miles per hour (mph) |
| --- | --- |
| 1 | 1.151 |
| 5 | 5.754 |
| 10 | 11.508 |
| 15 | 17.262 |
| 20 | 23.016 |
| 30 | 34.523 |
| 40 | 46.031 |
| 50 | 57.539 |
| 60 | 69.047 |
| 100 | 115.078 |

### Worked examples

**A 50-knot reading**

50 kn = 92.6 km/h, or about 57.539 mph.

**A wind forecast**

A wind of 20 kn is blowing at about 23.016 mph.

**A speed in mph**

60 mph is about 52.139 kn.

### From mph to knots

Multiply mph by 1.609344 to get km/h, then divide by 1.852.

### Common mistakes

**Adding an extra hour**

The word knot already includes the time. Knots per hour describes how quickly a speed changes.

### Frequently asked questions

**How do I convert knots to miles per hour?**

Each knot is about 1.151 mph. The calculator uses the full mile lengths before rounding.

**What is 50 kts in mph?**

About 57.54 mph to two decimal places.

**Is kts the same as knots?**

Yes. Forecasts often use kts for knots. The symbol kn means the same thing.

**Why is "knots per hour" misleading?**

A knot already measures distance per hour. A second “per hour” changes the meaning.

**What is the formula?**

Multiply knots by the length of a nautical mile and divide by the length of a road mile, using kilometres for both.

**How do I convert mph back to knots?**

Select Swap and enter the speed in mph to see knots first.

### Sources

[NOAA · Nautical miles and knots ↗](https://oceanservice.noaa.gov/facts/nautical-mile-knot.html)

[NIST · International mile ↗](https://www.nist.gov/pml/us-surveyfoot/revised-unit-conversion-factors)

Last updated 24 December 2026

## Gigabytes to Terabytes Converter

`/digital-storage/gigabytes-to-terabytes/`

**Title** GB to TB Converter | How Many Gigabytes in a Terabyte?

**Meta** Convert gigabytes to terabytes and back. See why 1 TB is 1,000 GB, compare GiB and TiB, and keep small file sizes visible.

1 TB = 1,000 GB.

Storage units · GB ↔ TB / GiB ↔ TiB

Gigabytes (GB) · 1000 / Gibibytes (GiB)

Swap direction · Terabytes (TB) / Tebibytes (TiB)

0.25 · 64 · 512 · 1000 · 1024

Match the unit letters to the size on your device.

**Result** 1 TB

1 TB = 1,000 GB

Copy · Reset

View reference table ↓

### Which divisor to use

TB = GB ÷ 1,000 · TiB = GiB ÷ 1,024

For gigabytes and terabytes, use the decimal scale. The extra i in GiB and TiB marks binary units called gibibytes and tebibytes.

### Decimal and binary storage sizes

The last two rows use binary units. Each answer is exact.

Scroll sideways to see all columns ↔

| Smaller unit (GB or GiB) | Larger unit (TB or TiB) |
| --- | --- |
| 0.25 GB | 0.00025 TB |
| 1 GB | 0.001 TB |
| 64 GB | 0.064 TB |
| 256 GB | 0.256 TB |
| 512 GB | 0.512 TB |
| 1,000 GB | 1 TB |
| 1,024 GB | 1.024 TB |
| 2,000 GB | 2 TB |
| 512 GiB | 0.5 TiB |
| 1,024 GiB | 1 TiB |

### Worked examples

**A small file**

0.25 GB = 0.00025 TB.

**The same number on two scales**

1,024 GB = 1.024 TB, while 1,024 GiB = 1 TiB.

**A drive labelled in terabytes**

2.5 TB = 2,500 GB.

### Back to gigabytes or gibibytes

Use Swap to multiply TB by 1,000 or TiB by 1,024. Copy keeps all the digits and removes the grouping commas.

### Common mistakes

**Mixing bits and bytes**

An uppercase B means bytes. A lowercase b means bits. One byte contains eight bits.

**Using 1,024 for GB**

Check for the i before choosing the binary scale.

### Frequently asked questions

**How many gigabytes are in 1 TB?**

One terabyte contains 1,000 gigabytes.

**How do I convert GB to TB?**

Move the decimal point three places to the left.

**Is 1,024 GB exactly one terabyte?**

No. It equals 1.024 TB. A total of 1,024 GiB makes one TiB.

**What does "gig to TB" mean?**

For storage, “gig” usually means a gigabyte. Check whether the size is labelled GB or GiB.

**Why does my computer show GiB or a smaller size?**

Some systems display binary units. A GiB contains more bytes than a GB, so the same byte count gives a smaller number in GiB.

**How many terabytes is 0.25 GB?**

Exactly 0.00025 TB.

### Sources

[NIST · Prefixes for binary multiples ↗](https://physics.nist.gov/cuu/Units/binary.html)

Last updated 24 December 2026

### Related tools

- [Bytes to MB](https://propersums.co.uk/digital-storage/bytes-to-mb/)
- [MB to bytes](https://propersums.co.uk/digital-storage/mb-to-bytes/)

## Hebrew Calendar Converter

`/date-time/hebrew-calendar-converter/`

**Title** Hebrew Calendar Converter | Jewish Dates and Years

**Meta** Convert UK dates to Hebrew dates or back. Check the Gregorian range of a Hebrew year, switch to after sunset and find Adar I or Adar II.

Convert a UK date or check a Hebrew year.

Conversion · Gregorian to Hebrew / Hebrew to Gregorian / Year range

Time of day · Before sunset / After sunset

UK date (DD/MM/YYYY) · 24/12/2026

Swap direction · Hebrew year / Day / Month

Choose the year first to see its months.

Enter a Hebrew year from 5700 to 5900.

This browser does not support the Hebrew calendar. The daytime table is still available.

Today uses London time. Choose after sunset manually.

**Result** 14 Tevet 5787

Before sunset · Daytime date

Copy · Reset

View reference table ↓

### Choosing the right day

Daytime date for conversion = UK date + 1 day after sunset, or + 0 days before sunset.

A Hebrew day starts the previous evening. Choose After sunset if the sun had set on the UK date you enter. The calculator uses your choice and does not estimate local sunset.

### Daytime dates around Hebrew year 5787

The converter supports Hebrew years 5700 to 5900, covering daytime dates from 14/09/1939 to 11/09/2140 inclusive.

Scroll sideways to see all columns ↔

| UK date (daytime) | Hebrew date |
| --- | --- |
| 11/09/2026 | 29 Elul 5786 |
| 12/09/2026 | 1 Tishri 5787 |
| 22/12/2026 | 12 Tevet 5787 |
| 08/02/2027 | 1 Adar I 5787 |
| 10/03/2027 | 1 Adar II 5787 |
| 01/10/2027 | 29 Elul 5787 |
| 02/10/2027 | 1 Tishri 5788 |

### Worked examples

**The evening before the new year**

After sunset on 11/09/2026 the Hebrew date is 1 Tishri 5787.

**The second Adar**

1 Adar II 5787 falls on 10/03/2027 by day. It began on the evening of 09/03/2027.

**A full Hebrew year**

The daytime dates of 5787 run from 12/09/2026 to 01/10/2027.

### Finding the UK date

Choose Hebrew to Gregorian. Enter the year, select a month available in that year and enter the day. The answer gives both the civil date and the evening on which the Hebrew day began.

### Common mistakes

**Using midnight as the boundary**

An evening event after sunset belongs to the next Hebrew date, even before the civil date changes.

**Choosing the wrong Adar**

Check the year first. A leap year has Adar I and Adar II. An ordinary year has one Adar.

### Frequently asked questions

**How do I convert a date to the Hebrew calendar?**

Enter the UK day, month and year, then choose whether the event took place before or after sunset.

**Why does one Hebrew year span two civil years?**

The Hebrew year starts in the autumn, so January comes partway through it.

**Does the date change at sunset?**

Yes. The Hebrew date changes at sunset while the civil date changes at midnight.

**How do I convert a Hebrew date to a UK date?**

Select Hebrew to Gregorian or use Swap to start from the date shown.

**Why are there two Adars?**

The extra month in a Hebrew leap year keeps the lunar months aligned with the seasons.

**Which Gregorian dates fall in Hebrew year 5787?**

From 12/09/2026 through 01/10/2027 by day.

### Sources

[Hebcal · Jewish calendar for 5787 ↗](https://www.hebcal.com/holidays/2026-2027)

[Hebcal · Start of 5788 ↗](https://www.hebcal.com/holidays/2027-2028)

Last updated 24 December 2026

### Related tools

- [Half birthday calculator](https://propersums.co.uk/date-time/half-birthday-calculator/)
- [Days until](https://propersums.co.uk/date-time/days-until/)
- [What year was I born?](https://propersums.co.uk/date-time/what-year-was-i-born/)
- [Exam extra time calculator](https://propersums.co.uk/date-time/exam-extra-time-calculator/)
