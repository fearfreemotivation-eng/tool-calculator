# Batch 1 verification · 22 December 2026

The brief numbers 35 converter checks and adds four site-wide checks. The table covers all 39.

## Results

- `npm test` ran Vitest with threads. One test file and 40 tests passed.
- `npm run build` produced 14 static HTML pages, robots.txt and sitemap.xml.
- `npm run astro -- check` returned zero errors, warnings and hints.
- Playwright visited all 14 pages and both text endpoints on the local preview at 360 × 640 and 1366 × 768. There were no JavaScript or console errors, no horizontal page overflow and no broken links across 14 internal destinations including the search anchor.
- The browser checks covered 16 required phrases, unique titles under 60 characters, descriptions, canonicals, result HTML, schema types, controls, clipboard contents and mobile placement. The checks used installed Chromium build 1255 via `CHROMIUM_PATH`. The preview test expects a running preview at `http://127.0.0.1:4321`.
- The phone captures show the initial viewport. Testing used desktop Chromium with resized viewports. Physical keyboards, other browser engines, production hosting, indexing and future ad delivery were outside this run.
- The site uses the requested placeholders SITE_NAME, https://example.com and [CONTACT_EMAIL]. No deployment or push was performed. The date records the implementation day. No publication date has been claimed.

## Mobile captures

[Pounds to stone](screenshots/pounds-to-stone.png) · [Litres to kg](screenshots/litres-to-kg.png) · [Ounces to grams](screenshots/ounces-to-grams.png) · [Grams to ml](screenshots/grams-to-ml.png) · [Fahrenheit to kelvin](screenshots/fahrenheit-to-kelvin.png)

## Checklist

The shared page lives in `src/pages/[category]/[slug].astro`. The guide names below refer to `src/lib/guides.ts`. Calculator behaviour comes from `src/components/Calculator.astro`, `src/lib/client.ts`, `src/lib/calculator.ts` and the pure functions in `src/lib/convert.ts`.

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
| W2 | Fixed | Shared page | Checked two empty 96 px slots and reviewed placement after result and examples |
| W3 | Fixed | Guide and related tools | Checked excluded headings and reviewed internal routes |
| W4 | Fixed | Layout and calculator | Reviewed scripts, source links and schema for offers or ratings |

## Files

Created `src/config.ts`, `src/lib/{convert,calculator,client,guides}.ts`, `src/components/{Calculator,Tools}.astro`, `src/pages/[category]/[slug].astro`, `src/pages/[page].astro`, `src/pages/404.astro`, `src/pages/robots.txt.ts`, `src/pages/sitemap.xml.ts`, `tests/convert.test.ts`, `tests/preview.mjs`, the five PNG files above and this report.

Updated `astro.config.mjs`, `package.json`, `package-lock.json`, `public/favicon.svg`, `src/layouts/Layout.astro`, `src/pages/index.astro` and `src/styles/global.css`.

## Documentation and sources

- Astro [routing](https://docs.astro.build/en/guides/routing/), [components](https://docs.astro.build/en/basics/astro-components/), [styles and CSS](https://docs.astro.build/en/guides/styling/), [endpoints](https://docs.astro.build/en/guides/endpoints/), [client scripts](https://docs.astro.build/en/guides/client-side-scripts/) and [configuration](https://docs.astro.build/en/reference/configuration-reference/).
- Tailwind CSS v4 [theme variables](https://tailwindcss.com/docs/theme), [responsive design](https://tailwindcss.com/docs/responsive-design) and [custom styles](https://tailwindcss.com/docs/adding-custom-styles). Local references included DESIGN.md, the Tailwind engineering playbook and gotchas. No skill scripts ran and no licence was accepted.
- [NIST conversion factors](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8), [NIST temperature](https://www.nist.gov/pml/owm/si-units-temperature) and [FAO/INFOODS density database](https://www.fao.org/4/ap815e/ap815e.pdf). Calculations use the exact constants in the brief. The density estimates vary with temperature and packing.
