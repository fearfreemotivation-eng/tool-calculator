# Batch 3 report

Five tools and two category pages added on main. The home page, search, navigation, related tools and sitemap use the shared registry in `src/config.ts` and `src/newTools.ts`. The existing nine calculation modules and guides are unchanged. Ads remain disabled.

## Verification

- `npm test` passed all 147 tests, including all 33 new reference rows and the fixed-clock cases in `tests/newTools.test.ts`.
- `npm run build` produced 27 pages. `astro check` found no errors, warnings or hints.
- `npm run verify` checked 14 tools at 320, 360, 375, 768, 1366 and 1440 px using installed Chrome. All 41 internal destinations resolved. No browser or console errors.
- The clock in the browser checks is fixed at 28 March 2027, 12:00 UTC. The two date results below are snapshots for that instant. The site calculates both in the browser and includes no fixed countdown in its HTML.

## Decisions and limitations

- The birthday starts at 01/01 without a year. The countdown starts at the next London midnight. The pint default uses eight decimal places. Empty AC power factor means unknown.
- No known outstanding feature failures. Testing used desktop Chrome at simulated widths. Native date and time pickers on physical phones and calendar imports in third-party apps were not verified. The download and calendar file contents were tested.
- Git pull reported main up to date. The supplied prompt was untracked before work started. No commit or push.
- The Astro documentation MCP was unavailable, so the official routing, components and styling guides were opened directly. The local Tailwind snapshot was uninitialised. No Tailwind skill scripts were run and no licence was accepted. The UI uses the existing project styles. Guide copy and mobile layouts were reviewed with the local Humanizer and Impeccable guidance.

## Checklist

Shared rendering lives in `src/components/LiveTool.astro` and `src/lib/liveClient.ts`. Each row identifies the page module under `src/lib/`.

| Item | Status | Requirement | Implementation |
| --- | --- | --- | --- |
| ST1 | Done | the inputs are weight fields. | `kilos.ts` · Mixed and decimal rows |
| ST2 | Done | the result is in kg. | `kilos.ts` · calculate → main |
| ST3 | Done | the guide is about weight only. | `kilos.ts` · guide sections and FAQ |
| ST4 | Done | the table has common UK weights. | `kilos.ts` · table, nine rows |
| ST5 | Done | show 1 st = 14 lb = 6.35029318 kg and kg = (14 × st + lb) × 0.45359237. | `kilos.ts` · formula and first section |
| ST6 | Done | compare 10.7 st (about 67.95 kg) with 10 st 7 lb (about 66.68 kg). | `kilos.ts` · Worked examples |
| ST7 | Done | stone to kg works on this page without clicking elsewhere. | `kilos.ts` · calculate and Swap |
| PT1 | Done | UK pint is the default. | `pints.ts` · standard field |
| PT2 | Done | the pint type is chosen and labelled. | `pints.ts` · standard options and detail |
| PT3 | Done | every table value is a real conversion. | `pints.ts` · table and litres |
| PT4 | Done | the decimals setting changes the main result. | `pints.ts` · places field and calculate |
| PT5 | Done | examples are UK milk bottles and a half pint. | `pints.ts` · Worked examples |
| PT6 | Done | a real Swap, exact in both directions. | `pints.ts` · calculate and liveClient.ts swap history |
| PT7 | Done | use "litres"; mention "liters" only for the US measure. | `pints.ts` · guide wording |
| HB1 | Done | there are date fields. | `birthday.ts` · Day, month and year fields |
| HB2 | Done | the result is a date. | `birthday.ts` · calculate → main |
| HB3 | Done | the six calendar month rule is explained. | `birthday.ts` · formula and anniversary |
| HB4 | Done | month-end and leap year cases are shown. | `birthday.ts` · samples and half |
| HB5 | Done | explain 182.5 and 183 days, and why the calendar method differs. | `birthday.ts` · Common mistakes |
| HB6 | Done | show next date, weekday and days left. | `birthday.ts` · calculate and liveClient.ts midnight refresh |
| HB7 | Done | FAQs are about birthdays only. | `birthday.ts` · guide FAQ |
| AW1 | Done | watts always depend on voltage. | `power.ts` · powerAt |
| AW2 | Done | there is a voltage field. | `power.ts` · volts field |
| AW3 | Done | DC, single-phase, three-phase and power factor are selectable. | `power.ts` · mode and factor fields |
| AW4 | Done | the reverse calculation uses voltage and power factor. | `power.ts` · calculate reverse branch |
| AW5 | Done | the table states 230 V and the power factor. | `power.ts` · table and second section |
| AW6 | Done | examples are electrical: 12 V × 5 A = 60 W; 230 × 13 = 2990 W; √3 × 400 × 10 × 0.8 ≈ 5542.56 W. | `power.ts` · Worked examples |
| AW7 | Done | explain watts, VA and power factor. | `power.ts` · second section and FAQ |
| DU1 | Done | calendar days are shown as their own number. | `until.ts` · calculate → main |
| DU2 | Done | the page answers date-based queries. | `until.ts` · targetDate and days |
| DU3 | Done | a time can be entered. | `until.ts` · time field and instants |
| DU4 | Done | the active time zone is labelled. | `until.ts` · helper and calendar.ts |
| DU5 | Done | one-tap Christmas, New Year and midnight. | `until.ts` · presets and targetDate |
| DU6 | Done | today gives a clear "0, today". | `until.ts` · calculate zero case |
| DU7 | Done | a worked comparison: 28 to 29 March 2027 is 1 calendar day but 23 hours. | `until.ts` · Worked examples and instants |

## Full page text

The following includes each page’s metadata, controls, default answer, complete guide, table, FAQs, sources and related links. Shared navigation and footer are omitted. Copy feedback reads “Copied” or “Select the result to copy it manually.” The JavaScript fallback reads “Enable JavaScript for live results.”

## Stones to Kilograms Conversion

`/weight-mass/stones-to-kg/`

**Title** Stones to Kilograms Conversion | Stone and lb to kg

**Meta** Convert stone and pounds to kg, or enter decimal stone. Compare 10 st 7 lb with 10.7 st, check the UK weight chart and switch back to kilos or stone.

Enter stone and pounds or a decimal weight in stone.

Input · Stone and lb / Decimal stone / Kilograms

Decimals · 0 to 4 (default 2)

Stone (st) 10 · Pounds (lb) 7 · Swap direction

Use whole stones with less than 14 lb, or choose decimal stone.

Result · 66.68 kg

147 lb total · 10.5 st

Copy · Reset

View reference table ↓

### From a scale reading to kilograms

kg = (14 × st + lb) × 0.45359237

1 st = 14 lb = 6.35029318 kg. Count the pounds in the whole stones first, then add the pounds on the dial.

### Common UK weights

Kilograms are rounded to two decimal places.

Scroll sideways to see all columns ↔

| Stone and pounds | Kilograms (kg) |
| --- | --- |
| 8 st 0 lb | 50.80 |
| 9 st 0 lb | 57.15 |
| 10 st 0 lb | 63.50 |
| 10 st 7 lb | 66.68 |
| 11 st 0 lb | 69.85 |
| 12 st 0 lb | 76.20 |
| 14 st 0 lb | 88.90 |
| 16 st 0 lb | 101.60 |
| 20 st 0 lb | 127.01 |

### Worked examples

**10 st 7 lb**

The extra 7 lb makes half a stone. That gives 147 lb in all, or about 66.68 kg.

**10.7 st**

Here the fraction is seven tenths of a stone, or 9.8 lb. The full weight is about 67.95 kg.

### Kilograms back to stone

Divide by 0.45359237 to get pounds. Each group of 14 gives one whole stone. Swap shows any pounds left over.

### Common mistakes

**Reading the decimal point as a separator**

Check the unit on your scales. For 10 st 7 lb, enter 10 and 7 separately or type 10.5 in decimal mode.

### Frequently asked questions

**How do I convert stone to kg?**

Multiply a decimal stone reading by 6.35029318.

**What is the stone to kilo conversion factor?**

Each stone weighs exactly 6.35029318 kg.

**Can I include pounds?**

Yes. Choose Stone and lb and put the extra pounds in the second box.

**How much is 10 st 7 lb in kg?**

It’s about 66.68 kg.

**Is 10.7 stone the same as 10 st 7 lb?**

No. The difference is 2.8 lb.

**How do I convert kg back to stone?**

Choose Kilograms to see whole stones and the remaining pounds, or divide by 6.35029318 for decimal stone.

### Sources

[Weights and Measures Act 1985 · Schedule 1 ↗](https://www.legislation.gov.uk/ukpga/1985/72/schedule/1)

Last updated 24 December 2026

### Related tools

- [Pounds to stone](https://propersums.co.uk/weight-mass/pounds-to-stone/)
- [Litres to kg](https://propersums.co.uk/weight-mass/litres-to-kg/)
- [Ounces to grams](https://propersums.co.uk/weight-mass/ounces-to-grams/)
- [Kg to stones and pounds](https://propersums.co.uk/weight-mass/kg-to-stone-and-pounds/)

## Pints to Litres Converter

`/kitchen-cooking/pints-to-litres/`

**Title** Pints to Litres Converter | UK and US Liquid Pints

**Meta** Convert pints to litres and millilitres. One UK pint is 568.26125 ml. Compare US liquid pints, check milk bottle sizes or convert litres back to pints.

Compare UK and US pints in litres and millilitres.

Pint type · UK imperial / US liquid

Decimals · 0 to 10 (default 8)

UK pints 1 · US pints / Litres · Swap direction

Enter a number or a fraction such as 1/2.

Result · 0.56826125 L

568.26125 ml · UK imperial

Copy · ½ · 1 · 2 · 4 · 6 · 8 · Reset

View reference table ↓

### Choosing the pint size

Litres = pints × litres per pint

Use 0.56826125 litres for a UK pint or 0.473176473 litres for a US liquid pint. Multiply the litres by 1,000 for millilitres.

### UK and US pint sizes

Read across to compare the same number of pints.

Scroll sideways to see all columns ↔

| Pints | UK litres | US liquid (litres) |
| --- | --- | --- |
| ½ | 0.284130625 | 0.2365882365 |
| 1 | 0.56826125 | 0.473176473 |
| 2 | 1.1365225 | 0.946352946 |
| 4 | 2.273045 | 1.892705892 |
| 6 | 3.4095675 | 2.839058838 |
| 8 | 4.54609 | 3.785411784 |

### Worked examples

**A four-pint milk bottle**

Four UK pints hold 2.273045 litres. A two-litre jug would overflow by 273.045 ml.

**A two-pint milk bottle**

Two UK pints give you 1.1365225 litres of milk.

**Half a pint**

Half a UK pint fills a jug to about 284.1 ml.

### Litres back to pints

Divide the litres by the size of one pint. Swap keeps your choice of pint.

### Common mistakes

**Using the wrong recipe measure**

Check where the recipe came from. A US liquid pint is smaller than a British pint.

### Frequently asked questions

**What is the UK pint to litre conversion factor?**

Multiply by 0.56826125. One UK pint holds 568.26125 ml.

**How many litres are in 4 UK pints?**

A four-pint bottle holds 2.273045 litres.

**Why does the result differ by country?**

Britain and the US use different gallons. Each liquid pint is one eighth of its own gallon.

**How much is one US liquid pint in litres?**

One US liquid pint holds 0.473176473 litres.

**How many UK pints are in a litre?**

A litre is about 1.7598 UK pints.

**How many ml are in half a pint?**

Allow about 284.13 ml for a UK half pint or 236.59 ml for a US liquid half pint.

### Sources

[Weights and Measures Act 1985 · Schedule 1 ↗](https://www.legislation.gov.uk/ukpga/1985/72/schedule/1)

[NIST · Conversion factors by unit ↗](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)

Last updated 24 December 2026

### Related tools

- [Grams to ml](https://propersums.co.uk/kitchen-cooking/grams-to-ml/)
- [Pounds to stone](https://propersums.co.uk/weight-mass/pounds-to-stone/)
- [Litres to kg](https://propersums.co.uk/weight-mass/litres-to-kg/)
- [Ounces to grams](https://propersums.co.uk/weight-mass/ounces-to-grams/)

## Calculate Half Birthdays

`/date-time/half-birthday-calculator/`

**Title** Half Birthday Calculator | When Is My Half Birthday?

**Meta** Calculate half birthdays by adding six calendar months. See your next date, weekday, days left and how leap years and month ends affect the result.

Find your next half birthday in London time.

Day (DD) 01 · Month (MM) 01 · Year (optional)

Add your birth year to see your first half birthday.

Next half birthday · 01/07/2027

Thursday · 95 days left · London time

Copy · Add to calendar (.ics) · Reset

View reference table ↓

### Finding the right day

Half birthday = birthday + 6 calendar months

Move ahead six months. Use the smaller of your birth day number and the last day of that month. A 29 February birthday always gives 29 August.

### Birthdays across the year

Dates use day/month/year. The countdown uses the date in London.

Scroll sideways to see all columns ↔

| Birthday | Half birthday |
| --- | --- |
| 01/01/2026 | 01/07/2026 |
| 29/02/2024 | 29/08/2024 |
| 31/03/2026 | 30/09/2026 |
| 31/08/2026 | 28/02/2027 |
| 31/08/2027 | 29/02/2028 |
| 25/12/2026 | 25/06/2027 |

### Worked examples

**At the end of March**

Six months after 31 March 2026 is 30/09/2026 because September has only 30 days.

**Across New Year**

For a Christmas Day birthday in 2026, count through to 25/06/2027.

### Common mistakes

**Adding a fixed number of days**

Half of 365 days is 182.5 days. Half of 366 is 183 days. The months you count through can be different lengths, so either shortcut can miss the date.

### Frequently asked questions

**When is my half birthday?**

Look six months ahead from your birthday. The calculator shows the next occurrence, including today.

**How many days is half a year?**

Half a common year is 182 days and 12 hours. Half a leap year is 183 days.

**What happens with 31 August?**

Your half birthday falls on 28 February, or 29 February in a leap year.

**What if I was born on 29 February?**

You can celebrate on 29 August every year.

**Is a half birthday always 182 days away?**

No. From 1 January to 1 July 2026 there are 181 days.

**Do I need my birth year?**

Day and month are enough for the next date. Your birth year also lets you check the first one.

### Sources

[US Naval Observatory · Leap years ↗](https://aa.usno.navy.mil/faq/leap_years)

Last updated 24 December 2026

### Related tools

- [Days until](https://propersums.co.uk/date-time/days-until/)
- [Pounds to stone](https://propersums.co.uk/weight-mass/pounds-to-stone/)
- [Litres to kg](https://propersums.co.uk/weight-mass/litres-to-kg/)
- [Ounces to grams](https://propersums.co.uk/weight-mass/ounces-to-grams/)

## Amps to Watts Calculator

`/electrical/amps-to-watts/`

**Title** Amps to Watts Calculator | UK 230 V, AC and DC

**Meta** Convert amperage to watts using volts and power factor. Compare 12 V DC, UK 230 V single-phase and balanced three-phase examples in watts and kW.

Calculate power from current and voltage.

Supply · AC single-phase / DC / Balanced AC three-phase

Volts (V) 230 · Power factor 1 · Amps (A) 5 · Swap direction

Example settings. Use RMS values and leave unknown power factor blank.

Result · 1150 W

1.15 kW · 1150 VA

Copy · Reset

Other modes · Line volts (V) · Line amps (A) · Watts (W)

Use RMS voltage and a positive power factor.

Enter the DC voltage and current.

Enter the DC voltage and power.

Enter power factor to see watts.

View reference table ↓

### Calculating electrical power

Watts = volts × amps × power factor × phase multiplier

For DC, use 1 for both factors. For AC, use RMS voltage and current. The multiplier is 1 for single-phase and √3 for balanced three-phase, using line-to-line voltage and line current.

### 230 V single-phase AC

Watts measure real power. Volt-amperes (VA) measure apparent power. Power factor (PF) is the ratio of watts to VA.

Scroll sideways to see all columns ↔

| Amps | W at PF 1 | W at PF 0.8 |
| --- | --- | --- |
| 1 | 230 | 184 |
| 3 | 690 | 552 |
| 5 | 1150 | 920 |
| 10 | 2300 | 1840 |
| 13 | 2990 | 2392 |
| 16 | 3680 | 2944 |

### Worked examples

**12 V DC**

12 V × 5 A = 60 W.

**230 V single-phase at PF 1**

230 × 13 = 2990 W.

**Balanced three-phase at PF 0.8**

√3 × 400 × 10 × 0.8 ≈ 5542.56 W.

### Watts back to amps

Divide watts by voltage, then by the phase multiplier and power factor. You need a known, positive power factor for AC.

### Common mistakes

**Assuming a power factor of 1**

Check the equipment data or leave the field blank for VA alone. This calculator does not select fuses or cables.

### Frequently asked questions

**How many watts is one amp at 230 V?**

At single-phase 230 V and PF 1, one amp gives 230 W. At PF 0.8 it gives 184 W.

**How do I convert amps to watts?**

Multiply current by voltage. For AC, apply the power factor and the multiplier for your supply.

**Why does the answer depend on voltage?**

At the same current and power factor, doubling the voltage doubles the power.

**Can I convert without the power factor?**

For DC, yes. For AC you can find VA, but you need the power factor for watts.

**What is 13 amps in watts at 230 V?**

On single-phase AC that gives 2990 W at PF 1 or 2392 W at PF 0.8.

**How does the three-phase calculation work?**

For a balanced load, multiply line voltage by line current and √3 to get VA. Multiply by power factor to get watts.

### Sources

[Schneider Electric · Real, reactive and apparent power ↗](https://www.electrical-installation.org/enwiki/Definition_of_reactive_power)

Last updated 24 December 2026

### Related tools

- [Pounds to stone](https://propersums.co.uk/weight-mass/pounds-to-stone/)
- [Litres to kg](https://propersums.co.uk/weight-mass/litres-to-kg/)
- [Ounces to grams](https://propersums.co.uk/weight-mass/ounces-to-grams/)
- [Grams to ml](https://propersums.co.uk/kitchen-cooking/grams-to-ml/)

## How Many Days Until Your Date?

`/date-time/days-until/`

**Title** How Many Days Until? UK Date and Time Countdown

**Meta** Count calendar days until any date, Christmas or New Year. Check how long till 12am and see the live hours and minutes left in UK time.

Count down to a date and time in the UK.

Date 29/03/2027 · Time (optional)

Europe/London · Use 24-hour time or leave blank for 00:00.

Calendar days · 1 day left

0d 11h 0m 0s left · 29/03/2027 00:00 London time

Copy · Next midnight · Christmas · New Year’s Day · Reset

This time occurs twice · BST (first) / GMT (second)

View reference table ↓

### Counting dates in London

Calendar days = target date − start date

Count each midnight you cross. The live timer measures the actual time between now and the target, with each full day worth 24 hours.

### Days from 1 January 2027

The count excludes 1 January and includes the target date.

Scroll sideways to see all columns ↔

| Target date | Calendar days |
| --- | --- |
| 02/01/2027 | 1 |
| 14/02/2027 | 44 |
| 01/05/2027 | 120 |
| 25/12/2027 | 358 |
| 31/12/2027 | 364 |
| 01/01/2028 | 365 |

### Worked examples

**When the clocks go forward**

From midnight on 28 March to midnight on 29 March 2027 is 1 calendar day. Only 23 hours pass because the clocks skip an hour.

### Common mistakes

**Choosing the wrong midnight**

00:00 marks the start of the date you choose. For the end of that day, choose 00:00 on the following date.

**Missing the repeated hour**

When the clocks go back, choose BST for the first occurrence or GMT for the second.

### Frequently asked questions

**How do I count the days until a date?**

Choose the date and count the midnights from today in London.

**How long is it until 12am?**

Select Next midnight to see the hours, minutes and seconds until 00:00 in London.

**How is the Christmas countdown calculated?**

Christmas selects 25 December at 00:00. After Christmas Day it picks next year’s date.

**Does the count include today?**

No. The count starts with the next calendar date.

**Why can a day last 23 or 25 hours?**

Britain puts the clocks forward an hour in spring and back an hour in autumn.

**What does a past date show?**

You’ll see the calendar days since that date and the elapsed time since the selected hour.

### Sources

[GOV.UK · When do the clocks change? ↗](https://www.gov.uk/when-do-the-clocks-change)

Last updated 24 December 2026

### Related tools

- [Half birthday calculator](https://propersums.co.uk/date-time/half-birthday-calculator/)
- [Pounds to stone](https://propersums.co.uk/weight-mass/pounds-to-stone/)
- [Litres to kg](https://propersums.co.uk/weight-mass/litres-to-kg/)
- [Ounces to grams](https://propersums.co.uk/weight-mass/ounces-to-grams/)
