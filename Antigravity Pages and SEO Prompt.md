# ProperSums website updates

Work inside stale-spectrum. Implement the changes, run checks and report results. Read AGENTS.md, PRODUCT.md and DESIGN.md first. Respect existing edits and keep Astro's static output, Tailwind styling, British English, existing URLs and calculator behaviour.

## Check Astro documentation first

Use the astro-docs MCP to verify custom 404 and 500 pages, static versus on-demand rendering, static file endpoints, robots.txt and XML sitemap generation for the installed Astro version. Cite the official documentation you consulted in your report. If the MCP is unavailable, say so and check the official docs at https://docs.astro.build/ before proceeding.

## Error pages

- Review src/pages/404.astro. Keep its search and home link. Make the error code and recovery options clear. Check a missing nested URL returns HTTP 404 with the custom page.
- Add a branded static 500 error document with a brief explanation, guidance to retry the original request, and links to Home and Contact. Keep it usable without JavaScript. Never expose exception details.
- Inspect deployment configuration. If supported, wire the built document into the host's error handling while preserving HTTP 500. Otherwise document the exact output path and remaining host setup. A direct visit to an HTML file does not prove server error handling works. Keep static output and avoid adding an SSR adapter.
- Set noindex on both error documents. Exclude them from the sitemap and avoid misleading canonical URLs. Check that styles and links work from nested paths.

## Information pages

Review src/config.ts, src/pages/[page].astro and the shared layout. Expand the existing routes in place. Avoid duplicate pages. Link all four from the shared footer using the full labels below. Use clear headings, short paragraphs, unique descriptions, correct canonical links and the existing responsive design.

- About Us (/about/) — Explain who the tools help, what they cover, how results are calculated and rounded, and how to report errors.
- Privacy Policy (/privacy/) — Inspect the actual code for calculator inputs, search, clipboard, storage, cookies, analytics, ads, external services and email contact. Distinguish confirmed behaviour from possible host logging. Flag unknown operator details, retention periods and other facts requiring owner review.
- Terms & Conditions (/terms/) — Explain intended use, assumptions, accuracy limits, rounding, independent verification and appropriate use. Avoid unsupported legal claims.
- Contact Us (/contact/) — Use CONTACT_EMAIL from config for a visible, clickable email address. Explain how to report a calculation issue with the tool URL, units, input and expected result. Do not request sensitive data or add a form without a backend.

Preserve existing H1s and titles as required by AGENTS.md. Do not invent business details, credentials, compliance guarantees or response times.

## Crawling and indexing

- Inspect src/pages/robots.txt.ts and src/pages/sitemap.xml.ts. Keep working endpoints and fix any gaps. Avoid duplicate files in public/ or a second sitemap generator.
- Ensure /robots.txt allows public crawling and declares the absolute /sitemap.xml URL derived from SITE_URL.
- Ensure /sitemap.xml is valid, correctly escaped XML with one absolute canonical HTTPS URL per indexable page. Include the homepage, category hubs, calculators and all four information pages. Exclude error documents, redirects, duplicates, non-HTML assets and noindex pages. Follow existing trailing slash conventions. Omit unverified lastmod dates.

## Verify and report

Run npm test, npm run build and npm run verify, following the project's preview setup. Inspect dist and parse the built sitemap. Compare its URLs with the built indexable pages. Check robots.txt, footer links, email link, error metadata and HTTP statuses. Review the changed pages on mobile and desktop, including keyboard navigation. Fix regressions and rerun affected checks.

Report changed files, working URLs, documentation links, test results, any unverified hosting behaviour and facts needing owner review. Do not deploy or push.
