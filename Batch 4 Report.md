# Batch 4 report

Five new tools and the Digital storage hub are registered in `src/config.ts` and `src/newTools.ts`. Home, search, About, category navigation, related links and the generated sitemap include them. The 14 earlier tools retain their calculations and guide text. The ad flag is unchanged.

## Verification

- `npm test` passed 201 tests across four files. `tests/batch4.test.ts` covers all 38 new table rows, examples, invalid input, precision, carry, cost and board-count cases.
- `npm run build` generated 33 pages. Astro checked 57 files with zero errors, warnings or hints.
- `npm run verify` checked 19 tools in installed Chrome at 320, 360, 375, 768, 1366 and 1440 px. All 52 internal destinations resolved. No page or console errors. The checks include a 5 MiB test file, clipboard values, decimal and binary modes, density, reverse calculations, adding and removing runs and openings, and custom stock and waste.
- The source of each new page contains the table, six FAQs, default result and en-GB page metadata. The application, page and breadcrumb schema use the existing template.

## Decisions and limitations

- The bytes page starts at six decimal places. Copy includes the exact decimal result and unit. The MB page copies ungrouped whole bytes. For a fractional byte count, Swap takes the whole bytes that fit, as shown alongside the exact answer.
- The fluid-ounce page starts at two decimals. Swap uses the UK volume and compares both standards. The requested US conversion appears beside the comparison table. The worked examples use UK measures. Weight mode has no default density.
- Linear feet starts at 10 ft with 0% waste and 2.4 m stock. Per-metre pricing uses order length and per-board pricing uses the estimated board count. No-joints estimates place the longest pieces first and reuse offcuts. They do not guarantee the best cutting plan or account for saw cuts. An opening width alone cannot locate a cut. With no joints and openings, the tool asks for separate runs on each side and withholds the piece count until these are supplied.
- No known failing checks. Browser tests used desktop Chrome with simulated widths. Physical phones and other browser engines were not tested.
- `git pull` reported main up to date. The supplied prompt was already untracked. No commit or push.
- The Astro MCP was unavailable. Official Astro routing, component and styling guides were consulted directly. The Tailwind skill had no local documentation snapshot. No scripts from that skill ran and no licence was accepted. The existing design system was reused with Impeccable UI review and Humanizer guidance for guide prose.

## Checklist

The shared calculator and interaction code is in `src/components/LiveTool.astro` and `src/lib/liveClient.ts`. Module names below refer to `src/lib` unless a different location is shown.

| ID | Status | Requirement | Where handled |
| --- | --- | --- | --- |
| BM1 | Done | 1,000,000 B gives 1 MB. | storage.ts · fromBytes and bytes.ts defaults |
| BM2 | Done | 1,048,576 B gives 1.048576 MB and 1 MiB. | storage.ts · decimal and binary outputs |
| BM3 | Done | reversing 1 MB gives 1,000,000 bytes. | storage.ts · toBytes |
| BM4 | Done | the table holds real conversions; no percentage formula. | bytes.ts · sizes and table |
| BM5 | Done | explain MB, MiB, Mb and MB/s in plain words. | bytes.ts · method and FAQs |
| BM6 | Done | correct category, breadcrumb and links. | src/config.ts, src/newTools.ts and shared tool route |
| BM7 | Done | check a real file or a byte count against an upload limit. | LiveTool.astro file and limit fields, liveClient.ts file.size, storage.ts capacity |
| MB1 | Done | 1 MB gives 1,000,000 bytes. | storage.ts · byteCount |
| MB2 | Done | 2.5 MB gives 2,500,000 bytes. | megabytes.ts · presets and examples |
| MB3 | Done | reversing 1,000,000 bytes gives 1 MB. | megabytes.ts · reverse branch |
| MB4 | Done | correct table, with MiB as a choice. | megabytes.ts · unit and table |
| MB5 | Done | decimal and binary can be compared. | megabytes.ts · side-by-side table |
| MB6 | Done | whole-byte copy and a clear rule for fractions of a byte. | storage.ts · toBytes floor and copy |
| MB7 | Done | links, FAQs and examples are about data only. | megabytes.ts guide and digital-storage peer filter in shared route |
| OZ1 | Done | 120 UK fl oz gives 3,409.5675 ml. | fluidOz.ts · ml and exact detail |
| OZ2 | Done | UK and US are both shown and labelled. | fluidOz.ts · main and detail |
| OZ3 | Done | fluid ounces and weight ounces are clearly separate. | fluidOz.ts · mode |
| OZ4 | Done | reversing 100 ml gives about 3.52 UK fl oz, not 100. | fluidOz.ts · reverse division |
| OZ5 | Done | correct table, including 120. | fluidOz.ts · table |
| OZ6 | Done | a real density field in weight mode. | fluidOz.ts · density field and validation |
| OZ7 | Done | full title and UK liquid examples only. | src/newTools.ts and fluidOz.ts examples, US comparison in the table introduction |
| KL1 | Done | 0.2 kg gives 0.440925 lb. | pounds.ts · initial amount and exact division |
| KL2 | Done | 70 kg and 100 kg give correct results. | pounds.ts · calculate and tests/batch4.test.ts |
| KL3 | Done | the table holds real conversions. | pounds.ts · table |
| KL4 | Done | reversing 1 lb gives 0.453592 kg. | pounds.ts · reverse multiplication |
| KL5 | Done | state clearly: kg to lb divides by 0.45359237, lb to kg multiplies. | pounds.ts · formula and reverse section |
| KL6 | Done | show 200 g, lb and oz, and st and lb. | pounds.ts · splitWeight and detail |
| KL7 | Done | weight category and weight links. | src/newTools.ts and shared tool route links |
| LF1 | Done | 10 ft shows 10 by default. | linear.ts · defaults and net |
| LF2 | Done | several runs, quantities and door openings. | src/components/RunOptions.astro, runRows.ts and linear.ts estimate |
| LF3 | Done | a direct feet to linear feet example (1:1). | linear.ts · fence example |
| LF4 | Done | 2.4 m, 3 m, 8 ft and custom stock. | RunOptions.astro and linear.ts stock selection |
| LF5 | Done | metric runs in m and mm. | linear.ts · scales and runRows.ts |
| LF6 | Done | no board feet without a thickness. | RunOptions.astro and linear.ts use length only |
| LF7 | Done | a worked skirting layout with offcuts. | linear.ts · skirting and cutting examples |

## Full page text

Each page includes its metadata, calculator labels, default answer, options, guide, table, FAQs, sources and related links. The shared header and footer are omitted. Copy feedback reads “Copied” or “Select the result to copy it manually.” The shared fallback reads “Enable JavaScript for live results.”

## Bytes to Megabytes Converter

`/digital-storage/bytes-to-mb/`

**Title** Bytes to MB Converter | Megabytes and MiB

**Meta** Convert bytes to megabytes and mebibytes side by side. Check a file against an upload limit and see why 1,000,000 bytes equals 1 MB.

Check a file size in megabytes and mebibytes.

Decimals · 2 to 12 (default 6)

Bytes (B) · 1,000,000

Upload limit (MB, optional)

Choose a file

Only the file size is read. Nothing is uploaded.

Swap direction · Megabytes (MB)

Copy takes the largest whole byte count that fits.

Enter a whole byte count or choose a file below.

**Result** 1 MB

0.953674 MiB · 8,000,000 bits

Copy · Reset

View reference table ↓

### Reading a file size

MB = bytes ÷ 1,000,000

For mebibytes (MiB), divide by 1,048,576 instead. Multiply bytes by 8 to count bits. A lowercase b means bits, so Mb means megabits. MB/s tells you how many megabytes move each second.

### File sizes in MB and MiB

These are the full values before rounding.

Scroll sideways to see all columns ↔

| Bytes | MB | MiB |
| --- | --- | --- |
| 1 | 0.000001 | 0.00000095367431640625 |
| 1,024 | 0.001024 | 0.0009765625 |
| 500,000 | 0.5 | 0.476837158203125 |
| 1,000,000 | 1 | 0.95367431640625 |
| 1,048,576 | 1.048576 | 1 |
| 5,242,880 | 5.24288 | 5 |

### Worked examples

**A one-megabyte file**

1,000,000 B = 1 MB.

**A binary unit**

1,048,576 B = 1 MiB = 1.048576 MB.

**A 5 MB upload limit**

5,242,880 B is 242,880 B over a 5 MB limit.

### Back to bytes

Multiply the MB figure by 1,000,000 to recover the byte count. Copy keeps the full MB value even if you display fewer decimals.

### Common mistakes

**Checking a rounded size**

A file can display as 5 MB and still exceed the limit. The check uses the original byte count.

### Frequently asked questions

**How do I convert bytes into MB?**

Divide the byte count by one million.

**How many bytes are in a megabyte?**

One megabyte contains 1,000,000 bytes.

**Is the byte to megabyte conversion decimal?**

Yes. The prefix mega means one million.

**Why does 1 byte in MB look like zero?**

One byte is 0.000001 MB. You need six decimal places to see that last digit.

**How do megabytes differ from MiB?**

One MiB holds 48,576 more bytes than one MB.

**Does MB/s mean the same as MB?**

No. MB measures size and MB/s measures transfer speed.

### Sources

[NIST · Prefixes for binary multiples ↗](https://physics.nist.gov/cuu/Units/binary.html)

Last updated 24 December 2026

### Related tools

- [MB to bytes](https://propersums.co.uk/digital-storage/mb-to-bytes/)

## Megabytes to Bytes Converter

`/digital-storage/mb-to-bytes/`

**Title** MB to Bytes Converter | Megabytes and MiB to Bytes

**Meta** Convert MB to bytes with exact decimal and binary results. Check 1 MB, 2.5 MB or 25 MB, and copy a whole-byte upload limit without commas.

Find the byte count for a decimal or binary file size.

Size unit · MB (decimal) / MiB (binary)

Megabytes (MB) · 1 / Mebibytes (MiB)

0.5 · 1 · 2.5 · 5 · 10 · 25

Swap direction · Bytes (B)

Enter a whole number of bytes.

Copy takes the largest whole byte count that fits.

**Result** 1,000,000 B

Copy gives digits only.

Copy · Reset

View reference table ↓

### Setting a limit in bytes

Bytes = MB × 1,000,000 or MiB × 1,048,576

Check the unit on the limit first. Choose MB for megabytes or MiB for mebibytes. You can paste the copied digits straight into a whole-byte field.

### Decimal and binary limits

Read across each row to compare the two possible byte counts.

Scroll sideways to see all columns ↔

| Size | MB in bytes | MiB in bytes |
| --- | --- | --- |
| 0.5 | 500,000 | 524,288 |
| 1 | 1,000,000 | 1,048,576 |
| 2.5 | 2,500,000 | 2,621,440 |
| 5 | 5,000,000 | 5,242,880 |
| 10 | 10,000,000 | 10,485,760 |
| 25 | 25,000,000 | 26,214,400 |
| 100 | 100,000,000 | 104,857,600 |

### Worked examples

**A decimal limit**

2.5 MB = 2,500,000 B.

**The difference at 25**

25 MiB gives you 1,214,400 B more than 25 MB.

**A fraction of a byte**

0.0000015 MB = 1.5 B, so 1 whole byte fits.

### From bytes to the selected unit

Swap and enter the byte count. The calculator divides by the multiplier for your chosen unit.

### Common mistakes

**Rounding a limit up**

Even a single extra byte can put a file over the limit. Copy drops any fraction.

### Frequently asked questions

**How much is one megabyte in bytes?**

A 1 MB allowance gives you 1,000,000 bytes.

**How do I convert MB to bytes?**

Move the decimal point six places to the right. Add zeros if needed.

**What is 2.5 megabytes in bytes?**

You get 2,500,000 bytes.

**Why is a MiB larger than a megabyte?**

A MiB is two to the power of 20 bytes, which is 1,048,576 bytes.

**Does "MBs to bytes" mean MB or MB/s?**

For a file size, “MBs” usually means megabytes. MB/s is a rate, so you’d also need the transfer time.

**Can I use a fraction of a byte as a file limit?**

Files use whole bytes. Use the whole number shown below a fractional answer.

### Sources

[NIST · Prefixes for binary multiples ↗](https://physics.nist.gov/cuu/Units/binary.html)

Last updated 24 December 2026

### Related tools

- [Bytes to MB](https://propersums.co.uk/digital-storage/bytes-to-mb/)

## Ounces to ml Converter

`/kitchen-cooking/ounces-to-ml/`

**Title** Ounces to ml Converter | UK and US Fluid Ounces

**Meta** Convert ounces to ml for UK and US recipes. Compare 1, 8 and 120 fluid ounces, swap ml to fl oz and check when an ingredient density is needed.

Compare UK and US fluid ounces in millilitres.

Ounce type · Fluid ounces / Weight ounces

Decimals · 0 to 6 (default 2)

Fluid ounces (fl oz) · 1

½ · 1 · 8 · 12 · 20 · 120

Swap direction · Millilitres (ml)

Enter millilitres to compare UK and US fluid ounces.

Weight ounces (oz) · Density (g/ml)

Use the density of your ingredient in g/ml.

Swap starts with the UK volume and compares both measures.

**Result** 28.41 UK ml

29.57 US ml

UK 0.02841 L · US 0.02957 L

Exact · UK 28.4130625 ml · US 29.5735295625 ml

Copy · Reset

View reference table ↓

### Choosing the right ounce

ml = fl oz × 28.4130625 (UK) or 29.5735295625 (US)

A fluid ounce measures volume. For a weight in ounces, multiply by 28.349523125 to get grams, then divide by the ingredient’s density in g/ml.

### Fluid ounces in millilitres

The same number of US fluid ounces fills a jug a little higher. 8 US fl oz = 236.5882365 ml.

Scroll sideways to see all columns ↔

| fl oz | UK ml | US ml |
| --- | --- | --- |
| 1 | 28.4130625 | 29.5735295625 |
| 2 | 56.826125 | 59.147059125 |
| 4 | 113.65225 | 118.29411825 |
| 8 | 227.3045 | 236.5882365 |
| 12 | 340.95675 | 354.88235475 |
| 16 | 454.609 | 473.176473 |
| 20 | 568.26125 | 591.47059125 |
| 120 | 3,409.5675 | 3,548.8235475 |

### Worked examples

**A large UK recipe**

120 UK fl oz = 3,409.5675 ml.

**A UK pint of milk**

568.26125 ml = 20 UK fl oz.

### From ml to fluid ounces

Divide by the number of millilitres in one fluid ounce. For example, a 100 ml mark is about 3.52 UK fl oz.

### Common mistakes

**Weighing a liquid**

If the recipe says fl oz, use a jug. If it specifies a weight, check the density before using a volume measure.

### Frequently asked questions

**How do I convert ounces to ml?**

For fluid ounces, multiply by the UK or US factor above. For weight ounces, choose Weight ounces and enter the density.

**How many ml are in one UK fluid ounce?**

One UK fluid ounce holds 28.4130625 ml.

**What is 120 oz in ml in the UK and US?**

For fluid ounces the UK result is 3,409.5675 ml and the US result is 3,548.8235475 ml.

**Why can the answer differ?**

A UK pint contains 20 UK fluid ounces. A US liquid pint has a different volume and contains 16 US fluid ounces.

**Can I convert weight ounces to ml?**

Yes, if you know how many grams of the ingredient fill one millilitre.

**How do I convert ml back to fl oz?**

Choose Swap and enter millilitres to see both UK and US readings.

### Sources

[Weights and Measures Act 1985 · Schedule 1 ↗](https://www.legislation.gov.uk/ukpga/1985/72/schedule/1)

[NIST · Conversion factors by unit ↗](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)

Last updated 24 December 2026

### Related tools

- [Grams to ml](https://propersums.co.uk/kitchen-cooking/grams-to-ml/)
- [Pints to litres](https://propersums.co.uk/kitchen-cooking/pints-to-litres/)
- [Pounds to stone](https://propersums.co.uk/weight-mass/pounds-to-stone/)
- [Litres to kg](https://propersums.co.uk/weight-mass/litres-to-kg/)

## 0.2 kg to lb and Kilograms to Pounds Calculator

`/weight-mass/kg-to-lb/`

**Title** 0.2 kg to lb | Kilograms to Pounds Calculator

**Meta** 0.2 kg is about 0.440925 lb or 7.0548 oz. Convert kilos to pounds, ounces and UK stone and pounds, then swap back to kilograms.

Convert kilograms to pounds, ounces and stone.

Decimals · 0 to 10 (default 6)

Kilograms (kg) · 0.2

0.2 · 0.5 · 1 · 5 · 70

Swap direction · Pounds (lb)

Choose how many decimal places to show for each weight.

**Result** 0.440925 lb

200 g · 7.054792 oz

0 lb 7.054792 oz · 0 st 0.440925 lb

Copy · Reset

View reference table ↓

### From kilograms to pounds

lb = kg ÷ 0.45359237

200 g is about 0.440925 lb. Divide the weight in kilograms by the number of kilograms in one pound.

### Everyday weights in pounds

The second column shows pounds to six decimal places.

[Kilograms to stone and pounds](https://propersums.co.uk/weight-mass/kg-to-stone-and-pounds/)

[Stone and pounds to kilograms](https://propersums.co.uk/weight-mass/stones-to-kg/)

Scroll sideways to see all columns ↔

| Kilograms (kg) | Pounds (lb) |
| --- | --- |
| 0.1 | 0.220462 |
| 0.2 | 0.440925 |
| 0.5 | 1.102311 |
| 1 | 2.204623 |
| 2 | 4.409245 |
| 5 | 11.023113 |
| 10 | 22.046226 |
| 70 | 154.323584 |

### Worked examples

**A 200 g packet**

0.2 kg weighs about 7.0548 oz.

**A 5 kg bag**

5 kg weighs about 11.023113 lb.

**A scale reading of 70 kg**

In stone and pounds, 70 kg is about 11 st 0.32 lb.

### Pounds back to kilograms

Multiply pounds by 0.45359237 to get kilograms. Swap lets you start with a reading in pounds.

### Common mistakes

**Reading the decimal part as ounces**

There are 16 ounces in a pound. Multiply the fraction of a pound by 16 to find the extra ounces.

### Frequently asked questions

**How much is 0.2 kg in lb?**

It’s about 0.440925 lb.

**How many pounds are in 1 kg?**

One kilogram is about 2.204623 lb.

**How does a kilos to pounds calculator work?**

It divides the kilos you enter by 0.45359237 and rounds the answer for display.

**Can it show ounces?**

Yes. The result includes total ounces and a separate reading in pounds and ounces.

**How do I convert kilos to stone and pounds?**

Convert to pounds first. Count complete groups of 14 lb as stones and keep the remainder in pounds.

**How do I convert pounds back to kg?**

Each pound adds 0.45359237 kg. Multiply your reading in pounds by that amount.

### Sources

[Weights and Measures Act 1985 · Schedule 1 ↗](https://www.legislation.gov.uk/ukpga/1985/72/schedule/1)

[NIST · Conversion factors by unit ↗](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)

Last updated 24 December 2026

### Related tools

- [Pounds to stone](https://propersums.co.uk/weight-mass/pounds-to-stone/)
- [Litres to kg](https://propersums.co.uk/weight-mass/litres-to-kg/)
- [Ounces to grams](https://propersums.co.uk/weight-mass/ounces-to-grams/)
- [Kg to stones and pounds](https://propersums.co.uk/weight-mass/kg-to-stone-and-pounds/)

## How to Figure Out Linear Feet

`/length-height/linear-feet/`

**Title** How to Figure Out Linear Feet | Free Calculator

**Meta** Measure linear feet for skirting, fencing or trim. Add runs, subtract doorways and see total feet, metres, waste and the estimated number of boards.

Measure the length of skirting, fencing or trim.

Feet (ft) · 10

Inches (in) · 0

Quantity · 1

Add run · Add opening

Run / Opening to subtract · Remove

Length · Unit (ft, m, mm, yd) · Quantity

Waste · 0%, 5%, 10%, 15%, Custom

Custom waste (%)

Stock length · 2.4 m, 3 m, 8 ft, Custom

Custom length · Unit (ft, m, mm, yd)

Joints · Joints allowed / No joints

Price (£, optional) · Price basis · Per metre / Per board

The count based on total length is a minimum, not a cutting plan.

Enter one length and how many times it occurs.

**Net length** 10 ft

3.048 m net

Order · 10 ft · 3.048 m

Minimum boards · 2

Copy · Reset

View reference table ↓

### Adding runs of trim

Net length = sum of (length × quantity) − openings

Measure each run along the edge you want to cover. Multiply the net length by 1 plus the waste percentage divided by 100. Divide that order length by the stock length and round up to a whole board.

### Linear feet in metres

One foot along a straight edge is one linear foot. Each foot measures 0.3048 m.

Scroll sideways to see all columns ↔

| Linear feet | Metres |
| --- | --- |
| 1 | 0.3048 |
| 3 | 0.9144 |
| 6 | 1.8288 |
| 8 | 2.4384 |
| 10 | 3.048 |
| 12 | 3.6576 |
| 20 | 6.096 |
| 50 | 15.24 |
| 100 | 30.48 |

### Worked examples

**A straight fence**

A 10 ft run measures 10 linear feet. With 10% waste, order 11 ft.

**Skirting a 4 m by 3 m room**

Two walls of each length total 14 m. Subtract a 0.8 m doorway for 13.2 m of skirting. With 10% waste, order 14.52 m, at least 7 boards of 2.4 m. Where joints are fine, finish a 4 m wall with a 1.6 m cut after the first board. The 0.8 m offcut can start the next wall.

**Three separate 5 ft lengths**

Without joints you need 3 boards of 8 ft. Each leaves a 3 ft offcut, too short for another piece.

### Common mistakes

**Counting width**

Measure along the run. A wider strip covers the same length.

**Assuming every offcut fits**

The length-based count is a minimum, not a cutting plan. With no joints, the estimate fits the longest pieces first and reuses offcuts. Allow for the width of each saw cut.

### Frequently asked questions

**How do I figure out linear feet?**

Add each measured length as many times as you need it, then subtract any gaps.

**How do I measure a linear foot?**

Measure 12 inches along the edge of the material.

**How do I convert feet to linear feet?**

Keep the same number. The word linear tells you that you’re measuring length.

**Does width matter?**

Width makes no difference to the distance along an edge.

**How do I measure around doors?**

Subtract the doorway once if you measured the full wall. For unbroken pieces, measure each side separately and leave out the doorway.

**Can I convert square feet to linear feet?**

Only if you know the coverage width. Divide the area in square feet by that width in feet.

### Sources

[NIST · Conversion factors by unit ↗](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)

[NIST · SI units of length ↗](https://www.nist.gov/pml/owm/si-units-length)

Last updated 24 December 2026

### Related tools

- [Height converter](https://propersums.co.uk/length-height/height-converter/)
- [Pounds to stone](https://propersums.co.uk/weight-mass/pounds-to-stone/)
- [Litres to kg](https://propersums.co.uk/weight-mass/litres-to-kg/)
- [Ounces to grams](https://propersums.co.uk/weight-mass/ounces-to-grams/)
