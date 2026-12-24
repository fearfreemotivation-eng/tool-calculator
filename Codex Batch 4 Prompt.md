# Batch 4: five new pages

Run `git pull` first and confirm you are on main with a clean working tree. Read AGENTS.md, PRODUCT.md and DESIGN.md. Use the Astro docs MCP and the tailwind-4-docs skill where needed (do not run that skill's scripts or accept any licence), $impeccable for UI and $humanizer for page text.

## Scope

Build one page at a time, in this order:

1. /digital-storage/bytes-to-mb/
2. /digital-storage/mb-to-bytes/ (share the conversion code with page 1)
3. /kitchen-cooking/ounces-to-ml/
4. /weight-mass/kg-to-lb/
5. /length-height/linear-feet/

Add the /digital-storage/ hub. Update the home page, search, sitemap, About text and internal links. Do not change the logic or page text of the 14 existing tools, except to add links. Never link to a page that does not exist.

## Rules for every page

- Match the existing finished pages: same layout and design system, one plain intro sentence, one helper line under the input, no "What this converter does" or "How to use it" sections.
- Guide: a short method with one formula, at most three worked examples, a short reverse conversion where it applies, at most two common mistakes, and the FAQs listed below.
- One compact reference table. No long charts.
- Instant results, Copy and Reset, Swap where there is a reverse direction, 44 px touch targets, a suitable keyboard on phones.
- Blank input is not zero. Reject negative and non-numeric input with a clear message. Never show a small non-zero result as 0.
- Static HTML and client-side JavaScript. Table and FAQ text must be in the initial HTML.
- Structured data: WebPage, WebApplication, BreadcrumbList, en-GB. No FAQPage, HowTo or ratings.
- British English. Cover the search intent naturally; exact keyword phrases are not required.
- Put the maths in src/lib and generate tables and examples from it. Avoid floating-point errors in exact values and in any rounding up.
- Related tools: at most four, same category first.
- Keep the ADS_ENABLED flag. No affiliate links.
- Cite only official or primary pages that you have actually opened (UK legislation for the UK fluid ounce and the stone, NIST for US measures, binary prefixes and length).

## Page 1: Bytes to MB

Title: Bytes to MB Converter | Megabytes and MiB
H1: Bytes to Megabytes Converter
Meta: Convert bytes to megabytes and mebibytes side by side. Check a file against an upload limit and see why 1,000,000 bytes equals 1 MB.

Default 1,000,000 bytes. Whole bytes, 0 or more. Use BigInt so very large values stay exact. Decimal MB is the main result, with MiB and bits below it. en-GB commas, exact copy, 2 to 12 decimals, Swap. Optional file picker that reads only the file size, with a visible line saying nothing is uploaded. Optional upload limit in MB, compared with the raw byte count, showing how much is spare or over.

Table (bytes = MB = MiB): 1 = 0.000001 = 0.00000095367431640625; 1,024 = 0.001024 = 0.0009765625; 500,000 = 0.5 = 0.476837158203125; 1,000,000 = 1 = 0.95367431640625; 1,048,576 = 1.048576 = 1; 5,242,880 = 5.24288 = 5.

Formulas: MB = bytes ÷ 1,000,000; MiB = bytes ÷ 1,048,576; bits = bytes × 8.
Examples: 1,000,000 B = 1 MB; 1,048,576 B = 1 MiB = 1.048576 MB; 5,242,880 B is 242,880 B over a 5 MB limit.

Fix:
- BM1: 1,000,000 B gives 1 MB.
- BM2: 1,048,576 B gives 1.048576 MB and 1 MiB.
- BM3: reversing 1 MB gives 1,000,000 bytes.
- BM4: the table holds real conversions; no percentage formula.
- BM5: explain MB, MiB, Mb and MB/s in plain words.
- BM6: correct category, breadcrumb and links.
- BM7: check a real file or a byte count against an upload limit.

FAQs: How do I convert bytes into MB? How many bytes are in a megabyte? Is the byte to megabyte conversion decimal? Why does 1 byte in MB look like zero? How do megabytes differ from MiB? Does MB/s mean the same as MB?

## Page 2: MB to bytes

Title: MB to Bytes Converter | Megabytes and MiB to Bytes
H1: Megabytes to Bytes Converter
Meta: Convert MB to bytes with exact decimal and binary results. Check 1 MB, 2.5 MB or 25 MB, and copy a whole-byte upload limit without commas.

Default 1 MB. MB / MiB switch. Presets 0.5, 1, 2.5, 5, 10, 25. Show the result with en-GB commas; Copy gives digits only. Swap to bytes to MB. Calculate from the typed decimal text using integers, not floating point. If the result has a fraction of a byte, show the exact value and, separately, the largest whole number of bytes that fits.

Table (input = MB as bytes = MiB as bytes): 0.5 = 500,000 = 524,288; 1 = 1,000,000 = 1,048,576; 2.5 = 2,500,000 = 2,621,440; 5 = 5,000,000 = 5,242,880; 10 = 10,000,000 = 10,485,760; 25 = 25,000,000 = 26,214,400; 100 = 100,000,000 = 104,857,600.

Formula: bytes = MB × 1,000,000, or MiB × 1,048,576.
Examples: 2.5 MB = 2,500,000 B; 25 MiB is 1,214,400 B more than 25 MB; 0.0000015 MB = 1.5 B, so 1 whole byte fits.

Fix:
- MB1: 1 MB gives 1,000,000 bytes.
- MB2: 2.5 MB gives 2,500,000 bytes.
- MB3: reversing 1,000,000 bytes gives 1 MB.
- MB4: correct table, with MiB as a choice.
- MB5: decimal and binary can be compared.
- MB6: whole-byte copy and a clear rule for fractions of a byte.
- MB7: links, FAQs and examples are about data only.

FAQs: How much is one megabyte in bytes? How do I convert MB to bytes? What is 2.5 megabytes in bytes? Why is a MiB larger than a megabyte? Does "MBs to bytes" mean MB or MB/s? Can I use a fraction of a byte as a file limit?

Pages 1 and 2 must not repeat each other's text; link between them.

## Page 3: Ounces to ml

Title: Ounces to ml Converter | UK and US Fluid Ounces
H1: Ounces to ml Converter
Meta: Convert ounces to ml for UK and US recipes. Compare 1, 8 and 120 fluid ounces, swap ml to fl oz and check when an ingredient density is needed.

Default 1 UK fluid ounce. Show UK and US liquid results together, each labelled next to the number. Presets ½, 1, 8, 12, 20, 120. Show ml and litres, 0 to 6 decimals, the exact value separately, and Swap. Label the input "Fluid ounces (fl oz)". A separate weight-ounce mode asks for a density in g/ml (above 0) and does not guess one.

Table (fl oz = UK ml = US ml): 1 = 28.4130625 = 29.5735295625; 2 = 56.826125 = 59.147059125; 4 = 113.65225 = 118.29411825; 8 = 227.3045 = 236.5882365; 12 = 340.95675 = 354.88235475; 16 = 454.609 = 473.176473; 20 = 568.26125 = 591.47059125; 120 = 3,409.5675 = 3,548.8235475.

Formulas: ml = fl oz × 28.4130625 (UK) or 29.5735295625 (US); weight mode: ml = oz × 28.349523125 ÷ density.
Examples: 120 UK fl oz = 3,409.5675 ml; 8 US fl oz = 236.5882365 ml; 568.26125 ml = 20 UK fl oz.

Fix:
- OZ1: 120 UK fl oz gives 3,409.5675 ml.
- OZ2: UK and US are both shown and labelled.
- OZ3: fluid ounces and weight ounces are clearly separate.
- OZ4: reversing 100 ml gives about 3.52 UK fl oz, not 100.
- OZ5: correct table, including 120.
- OZ6: a real density field in weight mode.
- OZ7: full title and UK liquid examples only.

FAQs: How do I convert ounces to ml? How many ml are in one UK fluid ounce? What is 120 oz in ml in the UK and US? Why can the answer differ? Can I convert weight ounces to ml? How do I convert ml back to fl oz?

## Page 4: Kg to lb

Title: 0.2 kg to lb | Kilograms to Pounds Calculator
H1: 0.2 kg to lb and Kilograms to Pounds Calculator
Meta: 0.2 kg is about 0.440925 lb or 7.0548 oz. Convert kilos to pounds, ounces and UK stone and pounds, then swap back to kilograms.

Default 0.2 kg, with "200 g is about 0.440925 lb" already in the initial HTML. Show lb, oz, lb and oz, and st and lb. Swap to lb to kg. Quick picks 0.2, 0.5, 1, 5, 70. Default 6 decimals. Rounding carries 16 oz into the next pound and 14 lb into the next stone. Reuse the existing weight logic.

Table (kg = lb): 0.1 = 0.220462; 0.2 = 0.440925; 0.5 = 1.102311; 1 = 2.204623; 2 = 4.409245; 5 = 11.023113; 10 = 22.046226; 70 = 154.323584.

Formulas: lb = kg ÷ 0.45359237; kg = lb × 0.45359237.
Examples: 0.2 kg ≈ 7.0548 oz; 5 kg ≈ 11.023113 lb; 70 kg ≈ 11 st 0.32 lb.

Fix:
- KL1: 0.2 kg gives 0.440925 lb.
- KL2: 70 kg and 100 kg give correct results.
- KL3: the table holds real conversions.
- KL4: reversing 1 lb gives 0.453592 kg.
- KL5: state clearly: kg to lb divides by 0.45359237, lb to kg multiplies.
- KL6: show 200 g, lb and oz, and st and lb.
- KL7: weight category and weight links.

FAQs: How much is 0.2 kg in lb? How many pounds are in 1 kg? How does a kilos to pounds calculator work? Can it show ounces? How do I convert kilos to stone and pounds? How do I convert pounds back to kg?

Do not repeat text from the stone pages; link to them.

## Page 5: Linear feet

Title: How to Figure Out Linear Feet | Free Calculator
H1: How to Figure Out Linear Feet
Meta: Measure linear feet for skirting, fencing or trim. Add runs, subtract doorways and see total feet, metres, waste and the estimated number of boards.

Start simple: one run in feet and inches, waste 0%. "Add run" rows allow m, mm, yd or ft, each with a quantity. Separate rows for openings to subtract, which cannot exceed the total run length. Show net length in feet and metres first. Waste 0, 5, 10, 15 or custom, shown as a separate order length. Stock length 2.4 m, 3 m, 8 ft or custom (above 0) gives a minimum board count. Optional price per metre or per board in pounds. A "no joints" option counts boards from whole cut pieces and warns when a run is longer than the stock. Say that a count based only on total length is a minimum, not a cutting plan. Width does not change linear feet, so do not ask for width or show board feet.

Table (feet = metres): 1 = 0.3048; 3 = 0.9144; 6 = 1.8288; 8 = 2.4384; 10 = 3.048; 12 = 3.6576; 20 = 6.096; 50 = 15.24; 100 = 30.48.

Formulas: net = sum of (length × quantity) − openings; order = net × (1 + waste ÷ 100); minimum boards = order ÷ stock, rounded up.
Examples: a 10 ft run = 10 linear feet (11 with 10% waste); a 4 m × 3 m room with a 0.8 m door = 13.2 m, 14.52 m with 10% waste, at least 7 boards of 2.4 m; three 5 ft pieces need three 8 ft boards without joints.

Fix:
- LF1: 10 ft shows 10 by default.
- LF2: several runs, quantities and door openings.
- LF3: a direct feet to linear feet example (1:1).
- LF4: 2.4 m, 3 m, 8 ft and custom stock.
- LF5: metric runs in m and mm.
- LF6: no board feet without a thickness.
- LF7: a worked skirting layout with offcuts.

FAQs: How do I figure out linear feet? How do I measure a linear foot? How do I convert feet to linear feet? Does width matter? How do I measure around doors? Can I convert square feet to linear feet?

## Testing and report

- Unit tests for every table row, example and edge case, including very large byte counts, fractions of a byte, 16 oz and 14 lb carries, board counts that divide exactly (no extra board from rounding), openings equal to and above the run total, and blank or negative input.
- Extend the browser check to all 19 tools at 320, 375, 768 and 1440 px, including adding and removing runs on the linear feet page.
- Run npm test, npm run build and npm run verify.
- Report: BM1 to BM7, MB1 to MB7, OZ1 to OZ7, KL1 to KL7 and LF1 to LF7 (35 items) marked done or not done with where each is handled, the full text of the five pages, and anything unresolved.
- Do not commit or push.
