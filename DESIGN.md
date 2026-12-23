# DESIGN.md

UK unit converters · Astro static output · Tailwind CSS v4 · Light theme

## 1. Design principles

- Make the answer the largest number. A visitor can type, read and copy it without pressing Convert.
- Keep the existing controls and calculation modes. Apply consistent visual hierarchy, input states and reading order to each tool.
- Use a white work surface, a pale violet answer panel and a small measuring-scale motif. Keep the rest of the page quiet.
- Keep the current British English content. For generated quantities, use a non-breaking space between each value and its unit.
- Display the site name from the existing configuration unchanged, even while it is a placeholder. Preserve the original violet, white and yellow visual identity.

## 2. Colour

| Tailwind token suffix | Hex | Use |
|---|---|---|
| canvas | #FAFAFD | Page background |
| surface | #FFFFFF | Header, calculator, fields, cards, table rows |
| ink | #211E38 | Headings, input values, body text |
| muted | #554F69 | Intro, helper text, units, breadcrumbs, ad label |
| line | #DDD9E8 | Decorative separators and card edges |
| control | #716A86 | Required boundaries of fields and outlined controls |
| brand | #5935B5 | Links, primary action, answer digits, selected chips |
| brand-hover | #462495 | Hovered links and primary actions |
| brand-press | #371875 | Pressed primary actions |
| answer | #F0ECFF | Result panel, current table row, subtle hover |
| pressed | #E8E1FF | Pressed secondary controls and cards |
| marker | #FFC75B | Decorative measuring tick only |
| focus | #005CC5 | Keyboard focus outline |
| error | #B42336 | Invalid border, warning icon and message |
| error-soft | #FFF0F1 | Invalid field background |
| success | #09654F | Copied checkmark and text |
| success-soft | #E3F7EF | Copied button background |

White on brand is 8.07:1. Brand on answer is 6.98:1. Muted on answer is 6.70:1. Keep normal text at 4.5:1 or higher and essential boundaries, icons and focus indicators at 3:1 or higher. Pair every status colour with text or an icon and accessible name.

## 3. Typography

Self-host one free family, **Source Sans 3**, as a Latin variable WOFF2 with weights 400–700 and `font-display: swap`. Include its OFL licence. Use the fallback stack in §7. Set the root to 100%. Values below are size / line height in CSS pixels at a 16px root. Use rem in code.

| Role | Below 768px | 768px and up | Weight |
|---|---|---|---|
| Result digits | 44 / 52 | 56 / 64 | 700 |
| Result unit | 24 / 32 | 32 / 40 | 600 |
| H1 | 26 / 32 | 40 / 48 | 700 |
| H2 | 22 / 28 | 28 / 36 | 700 |
| H3, card title | 18 / 24 | 20 / 28 | 600 |
| Numeric input | 24 / 28 | 28 / 36 | 600 |
| Guide body | 16 / 24 | 18 / 28 | 400 |
| Intro, select, table, search | 16 / 22 | 16 / 24 | 400 |
| Button, FAQ question | 16 / 22 | 16 / 24 | 600 |
| Field label, chip, table header | 14 / 20 | 14 / 20 | 600 |
| Breadcrumb, helper, error, ad label | 14 / 20 | 14 / 20 | 400 |

Set H1 and result tracking to −0.025em. Use normal tracking elsewhere. Apply `font-variant-numeric: lining-nums tabular-nums` to inputs, outputs and table numbers. Right-align numeric columns and their headings. Left-align descriptive cells. Keep each number and its unit together when space permits.

## 4. Spacing and surfaces

- Use a 4px spacing unit. Allowed layout gaps and padding are 4, 8, 12, 16, 20, 24, 32, 40, 48 and 64px. Use 8px between controls, 12px between field groups and 24px between mobile sections. Increase section gaps to 40px at 768px.
- Use 8px radii for chips and small buttons, 12px for fields, cards and the answer panel, and 20px for the calculator. Tables use a 12px outer radius. No pill-shaped navigation.
- Use 1px solid borders. Add an inset 1px ring on invalid and selected controls without changing dimensions. Reserve the single shadow in §7 for the calculator.
- Use 20px outline icons with a 2px stroke. Hide decorative SVGs from assistive technology. Give icon-only buttons an accessible action name.

## 5. Layout and page templates

Use a centred container with a maximum **content width of 1120px**. Subtract both gutters before applying the maximum. All flexible page grid tracks use `minmax(0, 1fr)`. Set grid children to `min-width: 0`.

| Viewport | Side gutter | Grid / gap | Tool cards per row | Calculator |
|---|---|---|---|---|
| 320–639px | 16px | 4 / 12px | 1 | Stacked |
| 640–767px | 24px | 8 / 16px | 2 | Stacked |
| 768–1023px | 32px | 8 / 20px | 2 | Two equal columns |
| 1024px and up | 40px | 12 / 24px | 3 | Two equal columns |

### Content and route ownership

- This document controls presentation. The existing Astro pages and their content data own every H1, title, introduction, label, description, example, validation message, FAQ, source and link. The role names and units in this document identify controls and data. Do not turn them into replacement page copy.
- Preserve all five existing tool H1s **verbatim**, including capitalisation, abbreviations, parentheses and punctuation. Record each rendered H1 before the change and compare it with the result after the change. Swapping direction, changing modes or selecting a preset must leave it intact. Let headings wrap naturally.
- Use the configured site name exactly as supplied, including a placeholder such as `SITE_NAME`. Display it as visible text beside the mark. Never substitute a brand, translate, trim, truncate or hide the configured value. Wrap long names and allow the header to grow.
- Generate navigation from published routes. Resolve every internal destination against the static build output, respecting the site base path and trailing-slash policy. Keep the existing URLs. Omit any missing destination from navigation, search results, cards and related tools. If a breadcrumb ancestor lacks a route, use plain text. Do not create a directory route, a stand-in link, a guessed slug or a link to a draft. Apply the same rule to the header, mobile menu, footer, error page and inline links. Preserve valid external source links.

### Page composition

| Template | Existing content in reading order |
|---|---|
| Home | Heading, search up to 640px wide, popular converters, category links. Keep the site's existing popularity order. |
| Category | Breadcrumb, heading, introduction, existing category search if present, responsive tool grid. Use published tools in that category. |
| Tool | Breadcrumb, H1, intro, calculator and result, reserved ad 1, guide sections with every reference table, worked examples, reserved ad 2, FAQ, sources, related tools. |
| About, Privacy, Contact, Terms | Shared header and footer, single prose column up to 68ch wide. Keep existing contact methods. |
| 404 | Existing error content and working recovery links. Use the shared search component if present. |

Centre the tool column at a maximum width of 960px. Let the calculator and tables use that full width. Cap each prose block at 68ch. Use one collection of published tool metadata for cards, menu items and search so the layout can grow to about 45 tools without a new navigation destination.

### First-screen budget at 360 × 640

Use CSS pixels at a 16px root, 100% zoom, closed navigation and the default software keyboard state before focus. All measurements are border-box. The page has 16px gutters, a 328px calculator, two 1px borders and two 16px inner paddings. The working width is **294px**. A paired row has two **143px** tracks with an 8px gap. The amount gets **242px** beside an 8px gap and a 44px Swap control. Reverse mixed weight uses two 117px tracks in those 242px.

The densest valid state is fluid ounces with a UK or US choice, an ingredient and a custom density. Use two paired rows, then the amount row. The first two rows each include a visible 20px label line, 4px gap and 48px control. Place any density explanation, presets and Reset after the primary answer. Keep the active density in the secondary result line.

| Element | Added height | Bottom from top |
|---|---:|---:|
| Header including bottom border | 56 | 56 |
| Breadcrumb | 44 | 100 |
| Existing H1, two lines | 64 | 164 |
| Gap and intro, one line | 4 + 22 | 190 |
| Calculator margin, border and top padding | 12 + 1 + 16 | 219 |
| Ounce type and fluid standard | 20 + 4 + 48 | 291 |
| Gap, ingredient and custom density | 8 + 20 + 4 + 48 | 371 |
| Gap, labelled amount and adjacent Swap | 8 + 20 + 4 + 52 | 455 |
| Gap, answer padding and label/Copy row | 8 + 12 + 44 | 519 |
| Main answer, one line | 52 | **571** |
| Secondary line and bottom padding | 20 + 12 | **603** |

| Mode at 360px | Selector rows | Primary answer ends | Answer panel ends |
|---|---:|---:|---:|
| Pounds, reverse mixed stones/pounds, Fahrenheit | 0 | 411px | 443px |
| Regular or troy ounces, grams by ingredient, volume with preset liquid | 1 | 491px | 523px |
| Fluid ounces with either standard, volume with custom density | 2 | 571px | 603px |

These are calculated layout budgets, not measurements of the live implementation. Remove absent rows together with their gap. Each extra selector row costs 80px. The result panel uses 140px without margins between its internal rows.

- A second intro line adds 22px, placing the fluid answer panel bottom at 625px. A single error line with a 4px gap adds 24px, placing it at 627px with a one-line intro. Even with both additions the primary line ends at 617px. In an invalid state replace the stale number with the empty result state.
- A second number line adds 52px. With the one-line intro the full number ends at 623px. Let secondary content continue below the fold. For a two-line intro plus a two-line number, reduce the calculator top margin from 12px to 4px on compact screens with two selector rows. This puts the number bottom at 637px.
- In compact mode use 8px gaps between calculator groups, overriding the general 12px rule. Avoid extra heading margins, duplicate unit labels above mode groups, internal titles or badges. Verify actual rendered positions with the existing copy. If text grows, allow vertical reflow. Never shorten copy, clamp lines, shrink type, hide controls or disable zoom to meet this budget.

## 6. Components and states

### Shared interaction rules

Every interactive target is at least 44 × 44px, including icon controls and navigation links. Use 8px separation for adjacent buttons. Apply the following to all controls. Keep focus visible over hover, error and selected states.

```css
:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 3px;
  box-shadow: 0 0 0 3px var(--color-surface);
}
```

Use 120ms ease-out transitions for colour, background and border only. Apply hover styles only on hover-capable devices. Disable transitions under `prefers-reduced-motion: reduce`. Use native disabled controls with canvas fill, muted text and line border. Never dim an entire component. Underline inline links, increase underline thickness from 1px to 2px on hover and use brand-press while pressed.

### Header and footer

- Use a static white header, 56px minimum height on mobile and 72px from 768px, including a 1px bottom line. Use a 28px brand-violet square mark with 6px corners and three bottom-aligned 3px ticks, heights 8, 16 and 11px. The centre tick is marker yellow, the others white. Place the configured name 8px from the mark in 20/24px bold text.
- Below 1024px keep the brand, search control and menu toggle visible. Each toggle opens an in-flow region below the header and closes the other. Set `aria-expanded` and `aria-controls`. Escape closes the region and restores focus to its trigger. Hidden content is unfocusable.
- From 1024px use the configured home link, published categories for weight, cooking and temperature, and search. Style a current link with a 2px violet underline and `aria-current="page"`. If future category links no longer fit, reuse the in-flow category menu. Its trigger is a button. Never add an index link for a nonexistent page.
- Footer uses a top line, 32px vertical padding, 16px link gaps, one column below 640px and three from 640px. Use existing category, informational and legal destinations only. Apply shared link states.

### Search and tool cards

- Use a labelled search field, 52px tall, with 16px horizontal padding, a leading search icon and a 44px Clear target when populated. Default, hover, focus and disabled styling follow the field rules. Filter published names, symbols and aliases locally, ignoring case and surrounding spaces. Preserve the existing empty, populated and no-match content.
- Render matches as normal links in a list, grouped by category. Announce counts politely. Tab moves through matches. Enter follows a focused match. Clearing the query restores the initial list and input focus. Keep published tool links in static HTML.
- Each tool card is a single link, minimum height 88px, white with a line border and 16px padding. Style the existing title and example or description with a 4px gap. Hover uses a brand border and answer fill. Press uses pressed fill. Focus outlines the whole card. Omit unavailable tools.

### Calculator shell and fields

- Use a white surface, 1px line border, 20px radius, calculator shadow and 16px padding. At 768px use 24px padding and a 24px column gap. Place fields left and the answer right. Put the wrapping presets and separate Reset action below the fields on desktop. Keep the answer aligned to the first field group even when the chips span several rows. Do not stretch the result to match a long preset list.
- Use DOM order mode controls, ingredient or density controls, amount with Swap, validation, result with Copy, presets, Reset. Use grid areas on desktop. On phones the complete preset list follows the result, so adding chips never pushes the initial answer down.
- Labels sit 4px above controls. Use a 52px numeric input with 12px horizontal padding and a persistent unit suffix. Use `type="text"` with `inputmode="decimal"` and the existing parser. Accept decimal points and correctly grouped UK thousands. Preserve signed temperatures, including a way to enter a negative value on phones. Keep incomplete input editable. Never coerce a blank value to zero.
- Use labelled native selects with 48px height, 12px radius, 16px text, 12px left padding and 32px reserved for an inset chevron. Give every field and wrapper `min-width: 0` and `width: 100%`. Use the native option picker when open. Keep the current selected option visible. If a value cannot fit at larger text sizes, give its control the full row.
- Default fields use surface and control border. Hover uses brand border. Focus uses the shared outline. Invalid fields use error-soft, an error border and inset ring. Set `aria-invalid="true"` and associate the existing error text using `aria-describedby`. Place it 4px below the affected group at 14/20px. Clear on correction. Keep errors separate from the result announcement.
- Reveal applicable controls in place without opening a dialog or moving focus. Remove inactive controls from focus order, validation and calculation with `hidden` and `disabled`. Retain existing tool logic, density data, precision, default values, modes and reverse behaviour except for the explicit requirements below.

### Tool-specific controls

The first column identifies existing tool data, not page titles. Use existing field names and copy. The row definitions are for 360px and above. Below 360px stack the mode and density controls when paired labels or fields would collide. Let the card grow vertically.

| Tool or state | Control layout | Behaviour |
|---|---|---|
| Pounds and stones | No selector row. Show the amount and Swap. Reverse uses separate stone and pound inputs side by side. | Retain mixed-unit output, decimal stone and kg. Carry a rounded remainder of 14 lb into the next stone. |
| Ounces, regular | One full-width ounce-type selector, then the amount. | Use the existing regular mass conversion. Hide standard, ingredient and density controls. |
| Ounces, troy | Same selector and amount layout. | Use the troy mass conversion and distinguish the unit in the input, result and copied value. Never reuse the regular-ounce factor. |
| Ounces, fluid | Row 1 pairs ounce type with the UK/US fluid standard. Row 2 shows the ingredient. For custom density, pair ingredient and numeric density in row 2. Put the amount in row 3. | Preserve both UK and US choices. Use the selected fluid volume conversion and ingredient density. Show the standard in the fluid unit and active density in the secondary result. Reverse uses the same standard and density. |
| Litres and kilograms | Pair the volume-unit selector and liquid selector in row 1. For custom density, add a full-width density field in row 2. Then show the amount. | Preserve **L, UK pint and UK gallon** in both directions. Apply the selected volume unit and density together. Keep imperial UK units distinct from US measures. |
| Grams and millilitres | One ingredient row. When custom density is active, split this row between ingredient and density. Then show the amount. | Keep the complete ingredient list, including water, milk, olive oil and flour. Use the selected ingredient’s existing density. |
| Fahrenheit and kelvin | No selector row. Keep the signed amount, Swap and result in their usual places. | Fresh load and Reset use **0 °F → 255.37 K**. Show 0 in the actual input. Preserve the full internal value and use two decimal places for this displayed result. Reject below −459.67 °F or below 0 K in reverse. |

Use a 48px density input with a visible g/ml unit. Density must be finite and greater than zero. Keep the full ingredient data and source information. A custom value overrides the active ingredient density only while selected. Do not silently replace unavailable density with water. Recompute on every change to mode, standard, unit, ingredient or density. A switch between mass and fluid units must never leave the old result on screen.

### Buttons, presets and result

- Primary Copy uses brand fill and white text. Hover uses brand-hover and press uses brand-press. Secondary Swap and Reset use surface, control border and brand text. Hover uses answer and press uses pressed. Buttons have an 8px radius, minimum 44px height and 12px side padding. Icon-only controls are 44px square.
- Place Swap beside the amount, with an 8px gap. Preserve the equivalent quantity, selected unit, mode, applicable standard, ingredient and density through a swap. Announce direction changes without changing the page heading. Reset restores the tool's configured startup state, independently of preset order.
- Presets are data-driven. Render every configured value for each tool and mode. There is **no maximum count**, row cap, carousel, truncation or hidden overflow. Keep existing lists for tools without an override below. Keep reverse preset logic and units consistent with the site's current direction.

| Preset set | Below 640px, in reading order | 640px and above, in reading order |
|---|---|---|
| Ounces, oz | **5, 28**, ½, 2½, 8, 16 | ½, 2½, 5, 8, 16, 28 |
| Fahrenheit, °F | −40, 0, 32, 68, 212 | −40, 0, 32, 68, 212 |

- Store ½ and 2½ numerically as 0.5 and 2.5. Render the fractions on their chips. Store −40 as a signed number. Preserve zero as a valid preset. Keep the correct unit in each accessible name. In fluid mode distinguish UK and US fluid ounces.
- Match visual, DOM and keyboard order. Use a single keyed chip list and reorder its nodes at the 640px breakpoint, retaining focus by numeric key. Never rely on CSS `order` alone. The first phone chip does not set the initial input.
- Use 8px horizontal and vertical gaps. Each chip has a 44px minimum height and width, 12px horizontal padding, 8px radius and 14/20px semibold text. Wrap between chips. Allow an unusually long single label to break inside the chip. Give Reset a separate row if it cannot fit without compressing the chips.
- Unselected chips use secondary states. Selected chips use brand fill, white text, an inset ring and `aria-pressed="true"`. Selected hover and press use brand-hover and brand-press. Update selection on manual edits or unit changes. Clear selection when no preset matches.
- Result panel uses answer fill, a 12px radius and 12px inner padding. Use a 44px top row with the existing result label, three-tick motif and Copy action. Follow with 52px minimum for the number and 20px for secondary equivalents. Use no extra vertical gap on mobile. At 768px increase padding to 24px and the value line to 64px. Use brand digits, ink units and muted secondary text.
- Update a semantic `<output>` on input. Announce settled changes politely after 300ms. Use full internal precision and the existing tool-specific formatter. Keep the initial temperature display at 255.37 K. Wrap between quantities before splitting long numbers. Leave the 44px mobile result size intact.
- Blank or invalid input clears stale output and disables Copy. Copy the displayed value with units and any applicable standard. On success use a checkmark and existing confirmation in success on success-soft for 2 seconds. On failure keep the result selectable and show existing fallback feedback. Clear feedback on value or mode changes.

### Reference tables

Render all reference data in static HTML, in the order below. Preserve the site's existing output precision, density assumptions, table headings, captions and additional columns. These keys are fixed. Never sample, paginate, trim, reorder, insert a row for the current input or replace the table with a moving range.

| Reference data | Fixed input keys, in source order | Required output columns |
|---|---|---|
| Pounds, lb | 14, 98, 100, 112, 140, 150, 180 | Stones and remaining pounds |
| Litres, L | 0.5, 1, 2, 5, 10 | Water, milk, olive oil, each in kg |
| Ounces, oz | ½, 1, 2½, 4, 5, 8, 16, 28 | Grams |
| Grams to ounces, g | 100, 250, 500 | Ounces |
| Grams by ingredient, g | 50, 100, 200, 250 | Water, milk, olive oil, flour, each in ml |
| Fahrenheit, °F | −459.67, −40, 0, 32, 68, 98.6, 212 | K and °C |

Keep both ounce tables on the ounce page simultaneously. Display the existing reference basis, including regular mass ounces where applicable. Keep every ingredient column even if another ingredient is selected. Do not apply a custom density to fixed reference columns.

**Matching**

- By default all data rows are white. Only highlight a row when the active, valid input matches a numeric key in the same table direction, input unit and compatible measurement mode. Compare canonical decimal values before rounding. Treat ½ and 0.5 as equal and 2½ and 2.50 as equal. Never select the nearest row.
- For example, 100 lb highlights the 100 lb row. 101 lb clears it. A reverse 100 g on the ounce page can highlight only the grams-to-ounces table. At initial 0 °F highlight the 0 °F row. Do not match a UK pint value against litre keys or a troy or fluid value against regular ounces.
- Clear highlights on blank, invalid or unmatched input and whenever direction, unit or mode becomes incompatible. Never match on a converted output. Use answer fill, 700 weight and `aria-current="true"` on the matching row. Keep the sticky row header in the same state.

**Wide tables at 360px**

- Place each table outside the calculator in a full-width guide block. At 360px the table frame is 328px wide, with a 326px scroll viewport inside the 1px borders. Set `min-width: 0` on every grid or flex ancestor. Keep the table's intrinsic minimum width inside its own scroll container. Never scroll the page horizontally.
- Use a real `table`, a caption, `scope="col"` on column headings, `scope="row"` on input keys, 12px vertical and 8px horizontal cell padding, canvas header fill, white rows and 1px dividers. Allow headings to wrap. Keep numeric values right-aligned and units clear in the headings.
- Use a first column of 80px and a minimum of 104px for each output column. The two-column minimum is 184px. Three columns need 288px. Both fit the 326px viewport. Four columns need 392px and five need 496px. Only the table frame scrolls, by 66px or 170px respectively at default text size. Allow extra space for larger text.
- Keep the first column sticky with an opaque background and a visible divider. Leave the native horizontal scrollbar available. Make an overflowing frame keyboard-focusable with `tabindex="0"`, `role="region"` and `aria-labelledby` referencing its existing caption or heading. Remove the extra tab stop when it fits. Recheck on resize and font load. Never hide columns, abbreviate ingredients away or trap vertical touch scrolling.

### FAQ, breadcrumbs and advertising

- **FAQ** — Use native `details` and `summary`, initially closed. Give each summary 52px minimum height and 12px vertical padding. Show a plus when closed and a minus when open. Hover uses answer, press uses pressed. Allow multiple open items. Add 16px below the answer.
- **Breadcrumb** — Use a semantic ordered list with decorative slash separators. Link only to published ancestors. Keep the current item plain with `aria-current="page"`. Below 640px omit the repeated current item because the unchanged H1 follows it. Keep ancestor targets 44px tall.
- **Ad slots** — Reserve space in initial HTML and CSS. Centre the existing muted ad label in a 20px line with 8px below. Use a 250px creative area below 768px and 90px above. Total reserved heights are 278px and 118px. Request 300 × 250 or 728 × 90 only when they fit. Otherwise request a fitting smaller creative or leave the space empty. Loading, filled, blocked and unfilled states retain the same height. Maintain 24px clearance from controls. Keep ads outside the calculator and after the complete preset group.

## 7. Tailwind CSS v4

Load this once in the global stylesheet. Put the licensed font file at `public/fonts/source-sans-3-latin.woff2`. Use `text-ui md:text-body` for interface text and `text-body md:text-reading` for guides. Pair each other responsive size with its `md:text-…-lg` counterpart.

```css
@import "tailwindcss";

@font-face {
  font-family: "Source Sans 3";
  src: url("/fonts/source-sans-3-latin.woff2") format("woff2");
  font-style: normal;
  font-weight: 400 700;
  font-display: swap;
}

@theme {
  --color-canvas: #FAFAFD;
  --color-surface: #FFFFFF;
  --color-ink: #211E38;
  --color-muted: #554F69;
  --color-line: #DDD9E8;
  --color-control: #716A86;
  --color-brand: #5935B5;
  --color-brand-hover: #462495;
  --color-brand-press: #371875;
  --color-answer: #F0ECFF;
  --color-pressed: #E8E1FF;
  --color-marker: #FFC75B;
  --color-focus: #005CC5;
  --color-error: #B42336;
  --color-error-soft: #FFF0F1;
  --color-success: #09654F;
  --color-success-soft: #E3F7EF;

  --font-sans: "Source Sans 3", system-ui, sans-serif;
  --font-weight-normal: 400;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
  --tracking-display: -0.025em;

  --text-meta: 0.875rem;
  --text-meta--line-height: 1.25rem;
  --text-ui: 1rem;
  --text-ui--line-height: 1.375rem;
  --text-body: 1rem;
  --text-body--line-height: 1.5rem;
  --text-reading: 1.125rem;
  --text-reading--line-height: 1.75rem;
  --text-card: 1.125rem;
  --text-card--line-height: 1.5rem;
  --text-card-lg: 1.25rem;
  --text-card-lg--line-height: 1.75rem;
  --text-section: 1.375rem;
  --text-section--line-height: 1.75rem;
  --text-section-lg: 1.75rem;
  --text-section-lg--line-height: 2.25rem;
  --text-title: 1.625rem;
  --text-title--line-height: 2rem;
  --text-title-lg: 2.5rem;
  --text-title-lg--line-height: 3rem;
  --text-field: 1.5rem;
  --text-field--line-height: 1.75rem;
  --text-field-lg: 1.75rem;
  --text-field-lg--line-height: 2.25rem;
  --text-unit: 1.5rem;
  --text-unit--line-height: 2rem;
  --text-unit-lg: 2rem;
  --text-unit-lg--line-height: 2.5rem;
  --text-result: 2.75rem;
  --text-result--line-height: 3.25rem;
  --text-result-lg: 3.5rem;
  --text-result-lg--line-height: 4rem;

  --spacing: 0.25rem;
  --spacing-tap: 2.75rem;
  --spacing-field: 3.25rem;
  --spacing-selector: 3rem;
  --radius-action: 0.5rem;
  --radius-panel: 0.75rem;
  --radius-calc: 1.25rem;
  --shadow-calc: 0 8px 24px #211E380D, 0 2px 4px #211E3808;
  --breakpoint-sm: 40rem;
  --breakpoint-md: 48rem;
  --breakpoint-lg: 64rem;
  --container-site: 70rem;
  --container-tool: 60rem;
  --container-search: 40rem;
  --container-copy: 68ch;
  --ease-control: cubic-bezier(0, 0, 0.58, 1);
}

@layer base {
  html { color-scheme: light; }
  body { @apply bg-canvas font-sans text-body text-ink; }
  input, output, table { font-variant-numeric: lining-nums tabular-nums; }
  :focus-visible {
    outline: 3px solid var(--color-focus);
    outline-offset: 3px;
    box-shadow: 0 0 0 3px var(--color-surface);
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition-duration: 0s !important; }
  }
}
```


### Component layout rules

Use these classes on the existing Astro components. Use `data-columns` for the total number of visible table columns, including the row key. When adding further columns, set `--outputs` to the number of output columns. The table width values scale with the root font.

```css
@layer components {
  .calculator-grid,
  .calculator-grid > *,
  .guide-grid,
  .guide-grid > *,
  .reference-frame,
  .preset-list {
    min-inline-size: 0;
  }

  .converter-fields,
  .control-pair,
  .amount-row {
    display: grid;
    gap: 0.5rem;
    grid-template-columns: minmax(0, 1fr);
  }

  .amount-row {
    grid-template-columns: minmax(0, 1fr) 2.75rem;
    align-items: end;
  }

  .amount-row > button {
    min-block-size: 2.75rem;
    margin-block-end: 0.25rem;
  }

  .control-pair > *,
  .amount-row > *,
  .converter-fields :is(input, select, fieldset) {
    min-inline-size: 0;
    max-inline-size: 100%;
    box-sizing: border-box;
  }

  @media (min-width: 22.5rem) {
    .control-pair {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .control-pair > :only-child,
    .control-pair > [data-span="full"] {
      grid-column: 1 / -1;
    }
  }

  @media (min-width: 48rem) {
    .converter-fields { row-gap: 0.75rem; }
  }

  .preset-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    max-inline-size: 100%;
  }

  .preset-list > button {
    flex: 0 0 auto;
    min-inline-size: 2.75rem;
    min-block-size: 2.75rem;
    max-inline-size: 100%;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--color-control);
    border-radius: var(--radius-action);
    background: var(--color-surface);
    color: var(--color-brand);
    font-size: var(--text-meta);
    line-height: var(--text-meta--line-height);
    font-weight: 600;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .preset-list > button[aria-pressed="true"] {
    color: var(--color-surface);
    background: var(--color-brand);
    border-color: var(--color-brand);
    box-shadow: inset 0 0 0 1px var(--color-brand);
  }

  @media (hover: hover) {
    .preset-list > button:enabled:hover {
      background: var(--color-answer);
      border-color: var(--color-brand);
    }
    .preset-list > button[aria-pressed="true"]:enabled:hover {
      background: var(--color-brand-hover);
    }
  }

  .preset-list > button:enabled:active { background: var(--color-pressed); }
  .preset-list > button[aria-pressed="true"]:enabled:active {
    background: var(--color-brand-press);
  }
  .preset-list > button[aria-pressed]:focus-visible {
    box-shadow: 0 0 0 3px var(--color-surface);
  }
  .preset-list > button:disabled {
    background: var(--color-canvas);
    border-color: var(--color-line);
    color: var(--color-muted);
    box-shadow: none;
  }

  .reference-frame {
    inline-size: 100%;
    max-inline-size: 100%;
    box-sizing: border-box;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    border: 1px solid var(--color-line);
    border-radius: var(--radius-panel);
    background: var(--color-surface);
  }

  .reference-frame table {
    --outputs: 1;
    inline-size: 100%;
    min-inline-size: calc(5rem + var(--outputs) * 6.5rem);
    table-layout: fixed;
    border-collapse: separate;
    border-spacing: 0;
    font-variant-numeric: lining-nums tabular-nums;
  }

  .reference-frame table[data-columns="3"] { --outputs: 2; }
  .reference-frame table[data-columns="4"] { --outputs: 3; }
  .reference-frame table[data-columns="5"] { --outputs: 4; }

  .reference-frame :is(td, th) {
    padding: 0.75rem 0.5rem;
    text-align: end;
    overflow-wrap: anywhere;
    background: var(--color-surface);
  }

  .reference-frame thead th {
    background: var(--color-canvas);
    font-size: var(--text-meta);
    line-height: var(--text-meta--line-height);
    font-weight: 600;
  }

  .reference-frame tbody :is(td, th) {
    border-block-start: 1px solid var(--color-line);
  }

  .reference-frame tr > :first-child {
    position: sticky;
    inset-inline-start: 0;
    z-index: 1;
    inline-size: 5rem;
    border-inline-end: 1px solid var(--color-line);
  }

  .reference-frame tbody tr[aria-current="true"] > * {
    background: var(--color-answer);
    font-weight: 700;
  }
}
```

When the second control in a pair is hidden, put `data-span="full"` on the remaining visible field. Remove it when the pair becomes active. The compact amount row's 44px button has a 4px bottom margin to centre it beside a 52px field.

## 8. Do and don’t

**Do**

- Pre-render the existing page content, correct default result, full reference tables, FAQ and source links in Astro. Keep the calculator, search, clipboard and navigation scripts small. Hydration must not change the initial value or cause layout shifts.
- Compare pre-change and post-change H1 text on all five routes. Check that the configured name remains visible even while it contains a placeholder. Crawl the built internal links and require zero missing destinations.
- Test 320, 360, 390, 639, 640, 768, 1024 and 1440px widths. At 360 × 640 check the actual amount and primary answer bounding boxes after fonts load. Require their bottoms to be at or above the viewport bottom before scrolling. Include both fluid standards with a preset ingredient and a custom density, every volume unit, reverse mixed weight, invalid values and Reset.
- Check all six ounce chips in both orders, all five temperature chips including zero and a synthetic longer list. Verify touch, focus and keyboard order, resizing across 640px and clean wrapping without loss of selection.
- Verify the six required reference sets contain 7, 5, 8, 3, 4 and 7 input rows respectively, in the listed order. Compare the keys and output columns, not just counts. Test matching, non-matching and invalid input. Confirm only the appropriate row changes state and the rows themselves remain unchanged.
- Test local table scrolling with keyboard and touch. At each width require `document.documentElement.scrollWidth <= document.documentElement.clientWidth`. Confirm the last ingredient column can be reached while the first column stays visible.
- Check 200% text resize, 400% zoom, visible focus, reduced motion, blocked ads and unavailable clipboard. Allow vertical reflow for accessibility.

**Don’t**

- Don’t change copy, routes, brand text, conversion factors, ingredient lists or existing features to make a layout fit.
- Don’t derive startup values from chip order, cap preset counts, collapse the fixed tables or insert the current input into a table.
- Don’t add accounts, affiliate links, pop-ups, sticky ads, floating toolbars, autoplay, large imagery, gradients or animated numbers.
- Don’t hide labels in placeholders, truncate results, assume an unknown density, round intermediate calculations or put an ad between input and answer.
- Don’t use fixed-height text containers, disabled zoom, global overflow clipping or colour alone to communicate a state.
