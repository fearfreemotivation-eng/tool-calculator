# Restyle verification · 23 December 2026

The production build has 14 HTML pages, robots.txt and sitemap.xml. No routes were added. The pre-change build supplied the comparison data. The original DESIGN.md, config, guides, calculator, conversion functions and Vitest cases were left untouched.

## Font provenance

The self-hosted font comes from Adobe’s [Source Sans 3 variable TTF distributed by Google Fonts](https://github.com/google/fonts/blob/main/ofl/sourcesans3/SourceSans3%5Bwght%5D.ttf). The [SIL OFL 1.1](https://github.com/google/fonts/blob/main/ofl/sourcesans3/OFL.txt) is in `public/fonts/OFL.txt`. The site makes no remote font request.

I used FontTools 4.69.1 with Brotli to make `public/fonts/source-sans-3-latin.woff2` from the upright variable font, retaining layout features and Latin, punctuation, arrows and maths symbols. The Google Fonts default Latin web range omits ≈. The CSS uses weights 400–700 and swap. Chromium reported SourceSans3 as the custom font for each of ½, −, ≈ and ° individually.

- Source SHA-256 `042FE2CC0B933E328410D7ACBD0AA6A1873DCA5AEF81875F4BC214B08825C7B9`
- WOFF2 SHA-256 `D2194F8C5F27CB5D9A6575B47A00754584C60F0A0A6517D4C4B33CAC52040118`

## Differences from DESIGN.md

| Area | Implementation and reason |
|---|---|
| Header search | Kept the existing direct /#search link. There is no extra in-flow header search panel or second toggle. The mobile category menu opens in flow and Escape restores focus. Home and 404 use the same local search. |
| Language line | Retained “United Kingdom · English” on desktop in the footer so the static header can use the specified height. |
| Cards | Existing cards have names, icons and arrows only. No new example or description text was added. |
| Grid | The card grids use the equivalent 1, 2 and 3 equal tracks with the specified gutters and gaps. Single-column pages and header use directly sized containers rather than unused 4, 8 or 12 tracks. |
| Grams to ml | Kept all five ingredient buttons required by the batch brief. They occupy two lines at 360px. Custom density gets its own row with a 4px calculator top margin on phones. See measurements below. |
| Density | The litres tool keeps kg/L. The other density fields use g/ml. Each unit stays visible in the existing label. |
| Number parsing | Preserved the existing comma-as-decimal parser, including its treatment of 1,000 as 1. UK thousands grouping was not added. |
| Presets and output | Existing presets switch back to forward conversion even after Swap. Their units reflect that action. Troy and fluid modes keep the forward result and copied value in grams. The selected ounce type or standard is visible on the input side and in reverse output. Clipboard text keeps ordinary spaces. The display uses non-breaking spaces. |
| Reference tables | Preserved live tables as required by the batch prompt and L1. Ingredient selection brings that column first. Custom density adds a column and invalid density hides affected tables until corrected. UK units and ounce modes update headers and values. Matching stays restricted to compatible default units and direction. Both ounce tables retain their original numeric keys, including decimal 0.5 and 2.5. The chips use ½ and 2½. Captions and frames reference the existing section headings to avoid repeated phrases. |
| Advertising | The two reserved blank slots are 278px and 118px at the respective breakpoints. There was no ad label to retain. No text, creative requests or ad scripts were added. |
| Artwork | The previous large home illustration was removed. Existing text arrows, warning and confirmation marks use characters where appropriate. |

## Checks and scope

- Astro check found zero errors, warnings or hints.

- `npm test` passed all 40 tests. `npm run build` generated 14 pages. `npm run verify` checked both requested sizes, the XML and text endpoints, all 14 internal destinations including the search fragment, required phrases, navigation, calculator behaviour and clipboard. Zero broken destinations and zero browser errors.
- The preview assertions now read the semantic output, separate errors, non-breaking spaces and new reserved ad heights. The original conversion expectations remain in place.
- `node tests/design.mjs` runs against the preview at 127.0.0.1 on port 4321. Optional BEFORE points to the original build. The comparison covered H1s, SEO metadata, JSON-LD, guide sections, examples, FAQ, sources and all default table headers, keys and output cells. Static and scripted calculator positions and values were compared at 360px.
- Widths checked were 320, 360, 390, 639, 640, 768, 1024, 1366 and 1440px. The six default sets have 7, 5, 8, 3, 4 and 7 rows. The two wider default tables scroll locally by 66px and 170px at 360px. Arrow keys and simulated touch reached the final column with the first key visible.
- Tested the preset orders, focus and selection across 640px, keyboard activation, touch, 42 extra synthetic chips, invalid inputs, Reset, matching and mismatches, disabled clipboard, reduced motion and reserved empty slots. No live ad network was involved.
- Headless Chromium was used with emulated touch. 200% text used a doubled root size. 400% reflow used the equivalent 320×200 CSS viewport and 4× device scale for a 1280×800 display. Native browser zoom controls, physical devices, other engines and screen readers were not tested.
- The Astro documentation MCP was unavailable. I consulted the official Astro component and styling guides online. The Tailwind skill had no local upstream snapshot. I used its bundled guidance and the supplied section 7 CSS without accepting an external repository licence.

## Rendered headings and measurements

The H1s in the first column matched the original build verbatim. Values are bottom coordinates in CSS pixels after fonts loaded at 360×640. The invalid state has an empty output.

| Heading or state | Amount | Primary answer |
|---|---:|---:|
| Lbs to Stones and Pounds Converter | 295 | 411 |
| Litres to Kilograms Converter (L to kg) | 375 | 491 |
| Ounces to Grams Converter (oz to g) | 375 | 491 |
| Grams to ml Converter by Ingredient | 423 | 539 |
| Fahrenheit to Kelvin Converter (°F to K) | 295 | 411 |
| Reverse mixed weight | 295 | 411 |
| UK pint and UK gallon | 375 | 491 |
| All volume units with custom density | 455 | 571 |
| Troy ounces | 375 | 491 |
| Both fluid standards with milk or custom density | 455 | 571 |
| Both fluid standards with invalid density | 479 | 595 |
| Grams with custom density | 495 | 611 |
| Grams with invalid density | 519 | 635 |

## Files and regression checklist

New files include the font and licence, shared Search.astro, display.ts, tests/design.mjs, this report and the screenshots archive. The shared layout, page templates, calculator, client, cards, favicon, global CSS and preview checks were revised. The archive includes home and all five initial tool viewports at 360×640 and 1366×768.

The original checklist below records the 35 converter fixes and four site-wide safeguards. The relevant regression evidence is the unchanged calculator and guide data, build comparisons, Vitest, preview suite and section 8 checks. The slot sizes have been updated from the earlier report.

| ID | Status | Where | Verification |
|---|---|---|---|
| L1 | Fixed | Liquid table | Selected milk, confirmed its first result column gave 2.06 kg for 2 L |
| L2 | Fixed | Custom density field | Entered 2 L at 1.5, saw 3 kg in result and table, checked zero rejection |
| L3 | Fixed | How density changes weight | Reviewed kg = L × density and checked 5 L oil gave 4.59 kg |
| L4 | Fixed | Swap | Reversed 2.06 kg milk to 2 L with selection retained |
| L5 | Fixed | Volume unit and UK bottle example | Entered four UK pints and a gallon of milk, checked 2.34 and 4.68 kg |
| L6 | Fixed | Liquid examples | Reviewed water and olive oil calculations |
| L7 | Fixed | Liquid FAQs | Counted each requested phrase once |
| G1 | Fixed | Ingredient calculator | Verified 100 g water to 100 ml and reverse |
| G2 | Fixed | Ingredient buttons | Selected flour and custom density, verified packing warning and 50 ml at density 2 |
| G3 | Fixed | Ingredient comparison | Checked 100 g flour row changed to 191.94 ml |
| G4 | Fixed | Guide and WebApplication | Reviewed ingredient instructions and parsed the JSON-LD graph |
| G5 | Fixed | Grams vs ml and worked examples | Checked the comparison phrases and milk example |
| G6 | Fixed | Measuring flour in a jug | Reviewed UK ml markings, packing and eye-level reading instructions |
| G7 | Fixed | Metadata in config | Checked the complete supplied description |
| F1 | Fixed | Temperature input | Inspected initial Fahrenheit label and zero value |
| F2 | Fixed | Live result | Confirmed 255.37 K with Celsius below |
| F3 | Fixed | temperature function | Tested −460 °F and −1 K rejection and accepted −459.67 °F |
| F4 | Fixed | Opening answer and chart | Checked phrase, 0 °F result and chart generated from temperature |
| F5 | Fixed | Conversion formula | Reviewed equation and tested freezing and negative readings |
| F6 | Fixed | Temperature route | Checked sitemap, single route, phrase and reverse control |
| F7 | Fixed | Shared updated constant | Compared visible date and schema with implementation date |
| S1 | Fixed | mixed and splitStone | Tested 14, 100 and 140 lb and carry at 13.999999 lb |
| S2 | Fixed | Stone guide | Reviewed 1 st = 14 lb and tested reverse calculation |
| S3 | Fixed | Default result and FAQ | Confirmed 7 st 2 lb and the requested phrase |
| S4 | Fixed | Stone chart | Vitest compared all seven mixed values against expected answers |
| S5 | Fixed | Stone method and example | Reviewed division and remainder steps and counted phrases |
| S6 | Fixed | Reverse fields | Changed 7 st 2 lb to 7 st 3 lb and observed 101 lb |
| S7 | Fixed | Stone page | Reviewed the HTML reference table and absence of decorative charts |
| O1 | Fixed | Ounce mode and description | Selected regular, troy and UK/US liquid measures with density |
| O2 | Fixed | Regular presets and chart | Clicked 5 and checked chart value 141.75 g |
| O3 | Fixed | Regular presets, chart and FAQ | Clicked 28, checked 793.79 g and counted the phrase |
| O4 | Fixed | Measure selector and examples | Reviewed region labels and tested UK and US water results |
| O5 | Fixed | Fraction shortcuts and parser | Clicked both shortcuts and entered 1/2 and 2 1/2 |
| O6 | Fixed | Reverse chart and FAQs | Verified 100 g gave 3.53 oz and checked both phrases |
| O7 | Fixed | Ounce type selector | Reviewed regular default, separate troy mode and six shortcuts |
| W1 | Fixed | Shared calculator | Checked bounding boxes at both sizes and reviewed five captures |
| W2 | Fixed | Shared page | Checked two empty slots (278px mobile and 118px desktop) and reviewed placement after result and examples |
| W3 | Fixed | Guide and related tools | Checked excluded headings and reviewed internal routes |
| W4 | Fixed | Layout and calculator | Reviewed scripts, source links and schema for offers or ratings |
