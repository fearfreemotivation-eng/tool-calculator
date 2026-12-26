Before implementation, follow these Git and baseline checks.

1. Run git status first.
2. If there are uncommitted changes other than this prompt
   file, stop and report them before running git pull.
3. Otherwise, run git pull --ff-only.
4. If the pull fails or requires conflict resolution,
   stop and report the issue.
5. Do not discard, overwrite, stash or reset existing work.
6. Record existing test failures before implementation.
7. Capture baseline screenshots where browser testing
   is available.

Update only the following ProperSums page:

https://propersums.co.uk/weight-mass/litres-to-kg/

Implement all the changes below while preserving the existing
website design, visual identity and functionality.

==================================================
1. SEO TITLE, H1, SUBTITLE AND META DESCRIPTION
==================================================

SEO Title:
Litres to Kilograms – Instant Calculator for Liquids

H1:
Litres to Kilograms Converter

Subtitle:
Find out how much your liquid weighs in kilograms. Simply select a liquid and enter the volume.

Meta Description:
Convert litres to kg instantly with our free calculator. Choose water, milk or olive oil, or enter a custom density to find out how much your liquid weighs.

Wording requirements:

- Use British English, including "litres", throughout.
- Do not rewrite the approved metadata.
- Keep kg lowercase.
- Do not introduce keyword stuffing.

Technical SEO:

- Update the HTML title and meta description.
- Synchronise Open Graph and Twitter Card metadata.
- Update relevant WebPage and WebApplication structured data.
- Preserve the existing canonical URL and slug.
- Ensure exactly one H1 exists.
- Ensure metadata is present in the statically generated HTML.

==================================================
2. EXPAND THE LIQUID DROPDOWN
==================================================

Preserve the existing options:

- Water
- Milk
- Olive oil
- Custom density

Add ONLY these five additional liquids:

- Petrol
- Diesel
- Honey
- Vegetable oil
- Sunflower oil

Do not add any other liquid presets.

Density requirements:

- Research and verify each new density using credible
  scientific, government, food composition or manufacturer
  sources.
- Use FAO/INFOODS, NIST or other appropriate reliable sources.
- Use only sources you have actually opened and verified.
- Never invent density values, references or citations.
- Do not blindly copy competitor density values.
- Use kg/L as the internal density unit.
- Clearly identify approximate density values.
- Account for temperature and composition variations where
  relevant.
- For variable products such as honey and vegetable oil,
  identify the representative product used.
- Avoid duplicate options with misleading differences.
- Preserve existing verified density values.
- Add genuine source references to the existing Sources section.
- If a density cannot be verified, leave that liquid out
  and report it.
- If a credible source provides a density without specifying
  a temperature, report "Temperature not specified by source".
- Never assume or invent a reference temperature.
- If a source provides a density range, clearly explain the
  representative value selected and how it was derived.
- Keep Water selected by default.
- Keep Custom density as the last dropdown option.
- Maintain a clean and mobile-friendly dropdown.

==================================================
3. ADD ADDITIONAL RESULT UNITS
==================================================

Keep kilograms as the primary result in forward conversion.

Display these secondary results beneath the primary result:

- Grams (g)
- Pounds (lb)
- Ounces (oz)

Example for 5 litres of milk at 1.03 kg/L:

5.15 kg

5,150 g · 11.354 lb · 181.66 oz

Milk · Approx. density 1.03 kg/L

Calculation requirements:

- Calculate all secondary units from the unrounded mass.
- 1 kg = 1,000 g.
- 1 lb = 0.45359237 kg.
- 1 oz = 0.028349523125 kg.
- Round only for display.
- Remove unnecessary trailing zeros.
- Use sensible precision for small and large values.
- Avoid displaying zero for small non-zero results.
- Use en-GB number formatting.
- Recalculate instantly whenever an input changes.
- Preserve Copy, Reset and Swap functionality.
- Preserve reverse conversion functionality.
- In reverse mode, keep volume as the primary result.
- Hide irrelevant secondary mass results in reverse mode.
- Maintain calculation accuracy when switching between
  forward and reverse conversion.
- Do not use rounded display values for subsequent calculations.

Design requirements:

- Preserve the existing violet result card.
- Keep the primary result visually dominant.
- Display secondary units using smaller, readable text.
- Allow secondary results to wrap naturally on mobile.
- Do not introduce additional result cards.
- Avoid unnecessary icons, decorative elements and visual clutter.
- Keep the calculator compact and easy to use.
- Avoid unnecessary increases in calculator height.

==================================================
4. IMPROVE THE EXPLANATORY CONTENT
==================================================

Keep the existing H2:

How to convert litres to kilograms

Replace the existing introductory explanation under this
heading with the following exact content:

A litre of water weighs about 1 kg, but a litre of milk weighs around 1.03 kg and a litre of olive oil weighs about 0.92 kg. The difference comes down to density.

Simply multiply the number of litres by the weight of one litre.

Display the formula clearly using the existing formula style:

Kilograms = Litres × Density (kg/L)

Add this simple example:

If one litre of milk weighs 1.03 kg, then 5 litres weigh 5 × 1.03 = 5.15 kg.

Content requirements:

- Use the exact approved wording.
- Keep the explanation short and easy to understand.
- Preserve useful existing information about density units.
- Preserve existing worked examples.
- Preserve the reverse conversion explanation.
- Preserve the Common mistakes section.
- Remove unnecessary repetition within the updated section.
- Do not add generic SEO paragraphs.
- Avoid robotic or overly technical writing.
- Maintain a natural, professional British English tone.
- Do not add unnecessary introductions or conclusions.

==================================================
5. IMPROVE INTERNAL LINKING
==================================================

Replace the existing unrelated Related Tools links with
these four pages:

1. Grams to ml
/kitchen-cooking/grams-to-ml/

2. Pints to litres
/kitchen-cooking/pints-to-litres/

3. Fluid ounces to ml
/kitchen-cooking/ounces-to-ml/

4. Kilograms to pounds
/weight-mass/kg-to-lb/

Internal linking requirements:

- Preserve the existing Related Tools design.
- Use standard crawlable HTML anchor links.
- Verify that all destination pages exist.
- Link the existing UK pint example naturally to the
  Pints to litres converter.
- Link relevant grams and millilitres content naturally
  to the Grams to ml converter.
- Use descriptive, natural anchor text.
- Avoid excessive or repetitive internal links.
- Do not create new pages.
- Do not introduce broken links.

==================================================
6. PRESERVE THE EXISTING REFERENCE TABLE
==================================================

- Preserve the existing dynamic reference table.
- Preserve all existing volume rows.
- Ensure newly added liquids work with the table.
- Keep the selected liquid first.
- Preserve existing comparison functionality.
- Update the table dynamically when the user changes
  the selected liquid or volume unit.
- Use the same verified density data as the calculator.
- Do not display every available liquid as a separate column.
- Avoid duplicate liquid columns.
- Prevent unnecessary horizontal scrolling.
- Preserve the existing mobile-friendly table styling.
- Ensure calculator results and table values remain
  consistent after rounding.

==================================================
7. DO NOT CHANGE THESE FEATURES
==================================================

- Do not add new FAQs.
- Do not remove or rewrite existing FAQs.
- Preserve FAQ structured data.
- Preserve the existing URL and canonical.
- Preserve UK pint and UK gallon conversions.
- Preserve custom density functionality.
- Preserve reverse conversion.
- Preserve Copy, Reset and Swap buttons.
- Preserve existing navigation and breadcrumbs.
- Preserve the existing typography and colour palette.
- Preserve light mode and dark mode.
- Preserve accessibility and keyboard navigation.
- Preserve responsive behaviour.
- Do not redesign the website.
- Do not modify unrelated converter pages.
- Do not change global SEO defaults.
- Do not introduce unnecessary dependencies.
- Keep the website static and client-side.
- Do not introduce external runtime API calls.
- Do not make unrelated code refactoring changes.

If shared components or modules must be modified, ensure
that the new behaviour is scoped exclusively to this page
and does not affect other calculators.

==================================================
8. TESTING AND QUALITY ASSURANCE
==================================================

Before making changes:

- Run the existing test suite.
- Record any pre-existing failures.
- Capture baseline screenshots where browser testing
  is available.

After implementation:

Run the complete existing test suite and production build,
including:

npm run verify
node tests/seo.mjs
npm run build

Update only the test assertions directly affected by the
approved changes.

Do not weaken, disable or remove existing checks.
Do not modify tests merely to make failures disappear.

Add regression tests covering:

- 1 L water = 1 kg.
- 5 L milk = 5.15 kg.
- 5 L olive oil = 4.59 kg.
- Every newly added liquid using its verified density.
- Custom density calculations.
- Grams, pounds and ounces conversion accuracy.
- Reverse conversion.
- Switching conversion direction repeatedly.
- UK pint conversions.
- UK gallon conversions.
- Empty and invalid inputs.
- Negative values.
- Zero and invalid custom density.
- Small decimal quantities.
- Large quantities.
- Dynamic reference table updates.
- Reset, Copy and Swap functionality.
- Switching between different liquid presets.
- Switching between custom density and preset liquids.

Test responsive layouts at:

- 320px
- 360px
- 390px
- 768px
- 1366px

Check for:

- Horizontal page overflow.
- Clipped text.
- Overlapping controls.
- Dropdown usability.
- Secondary result wrapping.
- Result readability.
- Mobile accessibility.
- Layout shifts.
- Dark mode compatibility.
- Touch target usability.
- Keyboard navigation.
- Calculator visibility on mobile.

Compare before and after screenshots where browser
testing is available.

Verify the generated static HTML contains:

- The exact approved SEO title.
- The exact approved H1.
- The exact approved meta description.
- The exact approved subtitle.
- Exactly one H1.
- Correct canonical URL.
- Updated structured data.
- Updated explanatory content.
- Correct internal links.
- All existing FAQs unchanged.
- Correct Open Graph and Twitter Card metadata.

==================================================
9. FINAL IMPLEMENTATION REPORT
==================================================

After implementation, provide:

1. All files changed.

2. Final SEO title, H1, subtitle and meta description.

3. All available liquids and their density values.

4. For every newly added liquid, provide:
   - Liquid name.
   - Density used in kg/L.
   - Original density figure from the source.
   - Original measurement unit.
   - Source name.
   - Direct source URL.
   - Reference temperature, if stated.
   - Any conversion or representative value calculation.

5. Any unverified or omitted liquid options and reasons.

6. Calculator accuracy test results.

7. Production build results.

8. Results of npm run verify and node tests/seo.mjs.

9. Mobile and desktop verification results.

10. Confirmation that existing FAQs remain unchanged.

11. Confirmation that unrelated pages remain unaffected.

12. Before and after screenshots where browser testing
    is available.

13. Any pre-existing test failures and any new failures.

14. A final git diff summary and git status.

Do not claim that any test passed unless it was actually
performed.

Clearly report any verification that could not be completed.

Do not make additional changes beyond the requested scope.

DO NOT COMMIT.
DO NOT PUSH.
DO NOT DEPLOY.