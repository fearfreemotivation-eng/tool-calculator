# TASK: Batch 1 v2: 5 UK converters with all 35 competitor weaknesses fixed

I have already initialised a new Astro project in this repository. Build inside it; do not scaffold a new one.

Name: SITE_NAME
Domain: example.com
Website description: A fast converter website for UK users, with simple tools for weight, kitchen and temperature conversions.
Competitor: https://tools.yalla-calculator.co.uk . Our site must be clearly better. You may open its pages to understand features and confirm the weaknesses in section 9. Do not copy its design, UI, text or code.

## How to work
- Use the Astro docs MCP to check current Astro APIs before using them.
- Use the `tailwind-4-docs` skill for all Tailwind work (Tailwind CSS v4).
- Read `@DESIGN.md` first and follow it for colours, typography, spacing and components. If it conflicts with a usability rule below (result visible on first screen, 44px tap targets, readable contrast), keep the usability rule and tell me.
- If the MCP, the skill or `DESIGN.md` is missing, stop and tell me. Do not guess a design.
- Static output only: Astro + TypeScript. No backend, no database, no UI framework.
- Finish the whole batch, run the checks at the end and fix what fails before reporting.

## 1. Config
Create `src/config.ts` holding `SITE_NAME = "SITE_NAME"` and `SITE_URL = "https://example.com"`. These are placeholders. Every title, canonical, sitemap entry and schema block must read from this file (`astro.config.mjs` `site` too).

## 2. Pages in this batch (only these)
- `/` : hub with a search box that filters the tool list, popular converters and category links. No calculator.
- `/weight-mass/`, `/kitchen-cooking/`, `/temperature/` : short intro + tool list.
- `/weight-mass/pounds-to-stone/`
- `/weight-mass/litres-to-kg/`
- `/weight-mass/ounces-to-grams/`
- `/kitchen-cooking/grams-to-ml/`
- `/temperature/fahrenheit-to-kelvin/`
- `/about/`, `/privacy/`, `/contact/`, `/terms/` : plain, honest text. Do not invent a company, address, team or email. Use `[CONTACT_EMAIL]` as a visible placeholder.
- `404`, `sitemap.xml`, `robots.txt`.

Never link to a page that does not exist. Reverse conversions happen inside the same page (swap control), not on separate URLs.

## 3. Shared tool page layout (one reusable component)
Order: breadcrumb → H1 → one line intro → calculator + result → ad slot 1 → sections listed per page → worked examples → ad slot 2 → FAQ → sources → related tools.

Show a truthful "Last updated" date on each tool page; it must never be earlier than the publish date.

Calculator rules:
- At 360×640 the input AND the main result are visible without scrolling.
- Result updates while typing. Swap, Copy and Reset buttons.
- `inputmode="decimal"`, real `<label>`s, `aria-live="polite"` on the result, tap targets at least 44px.
- Blank or invalid input shows a short message, never `0`, `NaN` or `Infinity`. No negative weights or volumes.
- Keep full precision internally; round only for display.
- Default result is rendered in the HTML, so it shows before JavaScript runs.
- Calculation functions live in `src/lib/convert.ts` (pure functions, no DOM).
- Quick reference tables are real HTML tables, generated at build time from the same functions. If the user changes liquid, ingredient or unit, the table updates too, including its column headings.

Ads: two empty placeholder slots with reserved height (no layout shift). No ad script, no affiliate links, no pop-ups.

## 4. SEO
- Unique title (under 60 characters), meta description, canonical, Open Graph tags, `lang="en-GB"`.
- JSON-LD on tool pages: `WebPage`, `WebApplication`, `BreadcrumbList`. No FAQPage or HowTo markup. No ratings or reviews.
- British English (litres, metres). Use "liter" only if natural in one FAQ.
- Write 5-6 FAQs per page with short direct answers. Every number in the text must come from the functions above or the constants below. No filler sections, no keyword stuffing.
- Under "Sources", cite only pages you have actually opened (NIST for unit definitions, FAO/INFOODS for densities). If you cannot open one, leave it out and tell me.

## 5. Exact constants
- 1 lb = 0.45359237 kg; 1 stone = 14 lb
- 1 avoirdupois oz = 28.349523125 g; 1 troy oz = 31.1034768 g
- UK pint = 0.56826125 L; UK gallon = 4.54609 L
- UK fl oz = 28.4130625 ml; US fl oz = 29.5735295625 ml
- Densities (kg/L = g/ml), label them "approximate": water 1, milk 1.03, olive oil 0.918, wheat flour 0.521
- K = (°F + 459.67) × 5/9; °F = K × 9/5 − 459.67

## 6. Page specs

### A. Pounds to stone
- Title: `Lbs to Stones Converter (UK Stone and Pounds)`
- Description: `100 lb equals 7 st 2 lb. Convert pounds into stone and pounds, decimal stone and kilograms, or reverse using separate st and lb fields.`
- H1: `Lbs to Stones and Pounds Converter`
- Sections: What is 100 lbs in stone? / Pounds in stone chart / How to convert lbs to stones / Decimal stone vs stone and pounds
- Default 100 lb. Main result `7 st 2 lb`, then decimal stone and kg. Reverse has separate st and lb fields.
- Remainder must stay 0 ≤ lb < 14. After rounding, 14 lb carries to 1 st.
- Table (lb): 14, 98, 100, 112, 140, 150, 180 → st+lb and decimal st.
- FAQ topics: 100lbs in stone; how to express pounds in stone; lbs to stones conversion; is 7.2 st the same as 7 st 2 lb (no: 7.2 st = 7 st 2.8 lb); 150 lb; stone back to pounds.

### B. Litres to kg
- Title: `Litres to kg Converter (L to kg): Water, Milk & Oil`
- Description: `Convert litres to kilograms for water, milk or olive oil. Enter your own density, switch back to litres or check a UK pint of milk.`
- H1: `Litres to Kilograms Converter (L to kg)`
- Sections: How much does 1 litre weigh? / Litres to kg by liquid / How density changes weight / UK pints and gallons
- Default 1 L water. Liquid: water, milk, olive oil, custom (custom density field visible only in custom mode, must be > 0). Volume unit: L, UK pint, UK gallon. Show density next to the result. Swap keeps the chosen liquid.
- Table (L): 0.5, 1, 2, 5, 10 × water, milk, olive oil.
- FAQ topics: 1 liter in kilograms; how to convert; are L and kg the same for water; 1 litre of milk; UK pint of oil; kg back to litres.

### C. Ounces to grams
- Title: `Ounces to Grams Converter (oz to g): 5 oz and 28 oz`
- Description: `1 oz is 28.35 g rounded. Convert 5 oz, 28 oz or a fraction to grams, go from grams to ounces, and avoid fluid ounce mix-ups.`
- H1: `Ounces to Grams Converter (oz to g)`
- Sections: How many grams are in an ounce? / 5 oz and 28 oz in grams / Ounces to grams chart / Grams to ounces chart / Regular, troy and fluid ounces
- Default 1 oz. Preset buttons ½, 2½, 5, 8, 16, 28 (5 and 28 first on phones). Accept fractions such as `1/2` and `2 1/2` (parse safely, never `eval`).
- Modes: regular oz, troy oz, fluid oz. Fluid oz requires UK or US plus an ingredient density, since it is a volume.
- Tables: oz → g for ½, 1, 2½, 4, 5, 8, 16, 28; g → oz for 100, 250, 500.
- FAQ topics: oz in 100 g; ounce to g conversion; 28oz to g; 5 ounces to grams; troy vs regular; UK fluid ounces to grams.

### D. Grams to ml
- Title: `Grams to ml Converter: Milk, Flour, Oil & Water`
- Description: `Convert grams into ml for water, milk, oil and wheat flour. Compare 100 g portions and see why a measuring jug gives different readings.`
- H1: `Grams to ml Converter by Ingredient`
- Sections: Grams vs ml explained / 100 g in ml by ingredient / How to convert g into ml / Measuring flour in a jug
- Default 100 g water. Ingredient buttons: water, milk, olive oil, wheat flour, custom density (> 0). Swap ml and g. Show a packing warning for flour.
- Table (g): 50, 100, 200, 250 × water, milk, olive oil, flour.
- FAQ topics: how to convert g into ml; grams vs ml; is 1 g the same as 1 ml; 100 g of milk; 100 g of flour; ml back to grams.

### E. Fahrenheit to Kelvin
- Title: `Fahrenheit to Kelvin Converter (°F to K) and Formula`
- Description: `0 °F is about 255.37 K. Convert Fahrenheit to kelvin, check the Celsius equivalent and see the formula for freezing, boiling and absolute zero.`
- H1: `Fahrenheit to Kelvin Converter (°F to K)`
- Sections: What is 0 °F in kelvin? / Fahrenheit to Kelvin chart / Conversion formula / Absolute zero and negative values
- Default 0 °F. K shown first, °C below. Presets −40, 0, 32, 68, 212 °F. Swap gives K → °F. Show an error below −459.67 °F or 0 K. Add a +/− button because phone decimal keypads lack minus.
- Table (°F / K / °C): −459.67, −40, 0, 32, 68, 98.6, 212.
- FAQ topics: 0 F in kelvin; Fahrenheit in kelvin; the formula; −40 °F; why K has no degree sign; kelvin back to °F.

## 7. Tests (Vitest) — all must pass
- 100 lb → 7 st 2 lb, 7.1429 st, 45.36 kg; 140 lb → 10 st 0 lb; 150 lb → 10 st 10 lb; 7 st 2 lb → 100 lb; 13.999999 lb → 1 st 0 lb
- 2 L milk → 2.06 kg; 5 L oil → 4.59 kg; 4 UK pints milk → 2.34 kg; 2.06 kg milk → 2 L
- 1 oz → 28.35 g; "2 1/2" oz → 70.87 g; 5 oz → 141.75 g; 28 oz → 793.79 g; 100 g → 3.53 oz; 1 troy oz → 31.10 g; 1 UK fl oz water → 28.41 g
- 100 g milk → 97.09 ml; 100 g flour → 191.94 ml; 91.8 g oil → 100 ml
- 0 °F → 255.37 K; 32 °F → 273.15 K; −40 °F → 233.15 K; −459.67 °F → 0 K; −460 °F → error; −1 K → error

## 8. Before you report
1. `npm test` and `npm run build` pass.
2. Open every page from the preview server with Playwright at 360×640 and 1366×768: no console errors, no horizontal scroll, result visible without scrolling, swap/copy/reset/presets work.
3. Crawl internal links: zero broken.
4. Report: files created, test output, screenshots of the 5 tool pages on mobile, and anything you could not verify.

5. Report the section 9 checklist as a table: ID, Fixed / Not fixed, where it is in the code or page, and how you verified it.

Do not deploy or push anywhere.

## 9. Weakness checklist (all 35 are mandatory)
These were found on the competitor's pages in my audit of 21 December 2026. Each line is what OUR page must do. The batch is not complete while any ID is open.

Editorial note for all sections. Exact search phrases are no longer required. Cover the search intent and the facts behind each phrase in natural British English. Keep all required topics and factual checks. Avoid keyword lists, hidden text and repetition.

### Litres to kg
- L1 (High) Table follows the selected liquid (competitor kept water values after choosing milk).
- L2 (High) Custom density changes the result: 2 L at 1.5 = 3 kg.
- L3 (High) Formula is kg = L × density, with a worked example (no generic percentage formula).
- L4 (Med) A visible swap control converts kg back to L.
- L5 (Med) UK pint and UK gallon are numeric inputs, with a UK milk bottle/jug example.
- L6 (Med) Worked examples use water and oil, never oz, temperature or length.
- L7 (Low) Visible text covers "liter in kilogram", "liter to kilograms", "liters kilograms", "l kg".

### Grams to ml
- G1 (High) The tool converts grams and ml (competitor shows a RAM latency calculator).
- G2 (High) Ingredient selector and custom density.
- G3 (High) Reference table shows g and ml.
- G4 (High) Guide, how-to text and structured data are all about g and ml.
- G5 (Med) Direct "g into ml" example and a clear "grams vs ml" / "gram vs ml" answer.
- G6 (Med) Explains the reading on a UK measuring jug; no US cups or butter sticks as the main examples.
- G7 (Low) Meta description is a complete sentence.

### Fahrenheit to Kelvin
- F1 (High) Opens with a °F input.
- F2 (High) Kelvin is the headline result.
- F3 (High) Negative kelvin and values below absolute zero are rejected.
- F4 (High) Ready answer for "0 f to kelvin" plus a °F chart with K values.
- F5 (Med) Direct "fahrenheit in kelvin" equation.
- F6 (Med) One single page serves "conversion fahrenheit kelvin"; no duplicate °F to K page.
- F7 (Low) Dates are consistent and truthful.

### Lbs to stones
- S1 (High) 14 lb = 1 st, 100 lb = 7 st 2 lb, 140 lb = 10 st.
- S2 (High) Inverse rate reads 1 st = 14 lb.
- S3 (High) Mixed stone + pounds output, with the "100lbs in stone" answer.
- S4 (High) Table values are correct, never 1:1.
- S5 (High) "pounds in stone" and "conversion lbs to stones": show the ÷14 and remainder steps.
- S6 (Med) Reverse mode with separate st and lb fields.
- S7 (Low) No percentage charts or decorative charts.

### Ounces to grams
- O1 (High) Description only promises modes the UI really has, including fluid oz with density.
- O2 (High) Regular 5 oz preset and table row (not only a troy/gold example).
- O3 (Med) 28 oz in presets and table ("28oz to g").
- O4 (Med) Every fluid oz example says UK or US.
- O5 (Med) ½ oz and 2½ oz shortcuts for UK recipes; no US butter stick.
- O6 (Med) Grams to ounces table with common weights, supporting "ounce to g converter" and "5 ounce to grams".
- O7 (Low) No bullion presets; troy sits in its own mode and does not clutter kitchen use.

### Site-wide (also mandatory)
- W1 Input and result on the first screen (competitor's input was 833px down on desktop).
- W2 Two ad slots only, never between the input and the result (competitor had 5 labels).
- W3 No filler blocks such as "Suggested Next Step", "Cite or Embed", "Common Mistakes" or unrelated article links.
- W4 No affiliate offers and no rating widgets.
