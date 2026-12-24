# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary audience:** UK users — students, home cooks, and everyday users — mostly on phones.
- **Situation and job:** Looking up a quick, accurate conversion in the middle of a practical task (checking body weight in stone and pounds, converting a recipe or packet weight for a kitchen scale or measuring jug, estimating liquid weight from volume, or converting Fahrenheit and kelvin with Celsius alongside).

## Product Purpose

Provide fast, accurate, clutter-free unit converters tailored for UK readers across weight and mass, kitchen and cooking, and temperature. Each tool calculates live in the browser, renders a default result in static HTML before JavaScript runs, and pairs the answer with the exact formula, density assumptions, worked examples, reference tables, FAQs, and cited primary sources.

Success means a visitor on a phone can enter a value, read the correct answer immediately without scrolling or pressing a submit button, copy it cleanly, and trust how it was calculated.

## Positioning

UK-accurate, clutter-free converters: exact NIST unit definitions paired with clearly labelled approximate FAO/INFOODS ingredient densities, density-aware kitchen and liquid maths (with UK pints, UK gallons, explicit UK vs US fluid ounces, custom density support, and flour-packing caveats), and instant answers on phones with no filler or dark patterns.

Reverse conversions live inside each converter via Swap rather than on duplicate URLs, and every reference table updates from the same pure calculation functions used for the live result.

## Operating Context

- **Primary device:** Mobile phones (verified down to 360 × 640 CSS pixels alongside desktop at 1366 × 768).
- **Everyday tools alongside the site:** Kitchen scales, UK measuring jugs marked in ml, food packets listed in grams or ounces, UK milk bottles (e.g. four-pint bottles), forms requesting stone/pounds or decimal stone, and coursework/scientific temperature problems requiring kelvin and Celsius.
- **Browser environment:** Static HTML served without a backend, database, or user accounts. Searches, conversions, and unit switches run entirely client-side; Copy writes to the device clipboard.

## Capabilities and Constraints

### Current scope (Batch 1 — 14 static pages)
- **Home (`/`):** Search box filtering published tools, popular converters, and category links (no calculator on the hub).
- **Categories:** `/weight-mass/`, `/kitchen-cooking/`, `/temperature/`.
- **Converters (5):**
  - `/weight-mass/pounds-to-stone/` — mixed stone and pounds (remainder `0 ≤ lb < 14`, carrying `14 lb` to `1 st`), decimal stone, kg, and reverse with separate `st` and `lb` fields.
  - `/weight-mass/litres-to-kg/` — water, milk, olive oil, and custom positive density; L, UK pint, and UK gallon inputs; Swap retaining chosen liquid.
  - `/weight-mass/ounces-to-grams/` — regular (avoirdupois) oz, troy oz, and UK/US fluid oz with ingredient density; fraction parsing (`1/2`, `2 1/2`) without `eval`.
  - `/kitchen-cooking/grams-to-ml/` — water, milk, olive oil, wheat flour (with packing warning), and custom positive density; Swap between g and ml.
  - `/temperature/fahrenheit-to-kelvin/` — K headline with °C alongside, `+/−` toggle for phone keypads, rejection below `−459.67 °F` / `0 K`, Swap to K → °F.
- **Information & utility routes:** `/about/`, `/privacy/`, `/contact/`, `/terms/`, `404`, `/sitemap.xml`, `/robots.txt`.

### Technical and editorial constraints
- **Architecture:** Static Astro output (`output: 'static'`), TypeScript, no backend, no database, no UI framework. Pure conversion logic lives in `src/lib/convert.ts`; full precision internally, rounding only for display.
- **Language:** British English (`en-GB`). Natural, plain, direct prose covering search intent and factual accuracy rather than forced exact-match keyword phrases, keyword lists, or filler.
- **Numeric fidelity:** Unit definitions are exact (NIST: 1 lb = 0.45359237 kg, 1 st = 14 lb, 1 avoirdupois oz = 28.349523125 g, 1 troy oz = 31.1034768 g, UK pint = 0.56826125 L, UK gallon = 4.54609 L, UK fl oz = 28.4130625 ml, US fl oz = 29.5735295625 ml, K = (°F + 459.67) × 5/9). Ingredient densities (FAO/INFOODS) are approximate and must be labelled as such (water 1, milk 1.03, olive oil 0.918, wheat flour 0.521 kg/L or g/ml).
- **Monetisation and trust:** Display ads only, limited to two reserved-height placeholder slots per tool page (never placed between input and result). No ad scripts active yet. No affiliate links, user accounts, pop-ups, sticky ads, floating toolbars, autoplay, or rating/review widgets. The site itself sets no cookies today; live ads will need a consent decision before launch.
- **Structured data:** `WebPage` (with `dateModified`), `WebApplication`, and `BreadcrumbList` JSON-LD on tool pages. Include one `FAQPage` matching the visible FAQs on each tool page and the home page. Exclude `HowTo`, offers and ratings markup.
- **Truthful metadata:** "Last updated" dates reflect actual changes and are shared between visible text and JSON-LD (`src/config.ts`). No invented company, team, address, or testimonials.

### Open / undecided facts
- Final brand name (`SITE_NAME`), production domain (`https://example.com`), and contact email (`[CONTACT_EMAIL]`) are undecided placeholders.
- Live ad provider, UK GDPR / PECR consent handling, and hosting/logging policy details remain open until display ads and production hosting go live.
- Post-Batch-1 roadmap beyond the initial 5 converters is undecided (layout capacity assumes growth toward ~45 tools without inventing routes today).

## Brand Commitments

- **Name:** Placeholder `SITE_NAME` in `src/config.ts` until a final brand is chosen; do not invent or substitute a name.
- **Voice:** Plain, direct, honest British English. Clear labels, short direct FAQ answers, explicit assumptions and units (including UK vs US where relevant), and zero sales filler.
- **Visual identity constraint:** Existing `DESIGN.md` owns visual presentation and is not modified by this record.

## Evidence on Hand

- **Live implementation:** `src/config.ts`, `src/lib/convert.ts`, `src/lib/calculator.ts`, `src/lib/client.ts`, `src/lib/guides.ts`, `src/pages/`.
- **Guide content:** 21 guide sections, 10 worked examples, and 25 FAQs across the 5 Batch 1 converters (`src/lib/guides.ts` and `src/lib/faq.ts`).
- **Cited external references:**
  - NIST Special Publication 811, Appendix B.8 (conversion factors by unit)
  - NIST SI units of temperature
  - FAO/INFOODS Density Database (PDF)
- **Verification:** 75 unit tests in `tests/convert.test.ts`; end-to-end Playwright checks in `tests/preview.mjs` covering 14 pages, `robots.txt`, `sitemap.xml`, internal links, and 360 × 640 / 1366 × 768 viewports; mobile captures in `screenshots/`.
- **Absences not to fabricate:** No live production domain or deployment, no analytics/traffic figures, no user reviews or testimonials, no company/team details, no active ad network, and no contact inbox behind `[CONTACT_EMAIL]`.

## Product Principles

1. **Answer first, instantly:** Input and live result sit on the first mobile screen without scrolling or pressing a submit button, and default answers render in static HTML.
2. **One accurate source of truth:** Calculator results, reference tables, worked examples, and FAQs derive from the same pure conversion functions and cited constants.
3. **UK context by default:** Default to UK units and practical UK examples (stone and pounds, UK pints, UK measuring jugs in ml); explicitly label US equivalents where confusion is likely.
4. **Honest limits over false precision:** Label densities as approximate, warn about flour packing, reject invalid or impossible inputs (negative weights/volumes, below absolute zero) with short plain messages, and never output `0`, `NaN`, or `Infinity` for invalid entries.
5. **Respect the reader:** Zero dark patterns, no affiliate clutter, no duplicate reverse-conversion pages, and reserved non-intrusive ad slots only.

## Accessibility & Inclusion

- **Target standard:** WCAG 2.2 AA.
- **Confirmed interaction expectations:** Real visible `<label>` elements (no placeholder-only labels), `inputmode="decimal"` with `+/−` control where negative numbers are valid, `aria-live="polite"` result announcements, at least 44px tap targets, keyboard-navigable controls with visible focus, zoom left enabled, and status states communicated with text or icons alongside colour.
- **Language & readability:** `lang="en-GB"`, natural British English, consistent typographic minus sign (`−`) for negative temperatures, and non-breaking spaces keeping values and units together.
