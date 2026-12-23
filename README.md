# UK unit converters

Static Astro site with five converters for weight, cooking and temperature. Calculations run in the browser. Shared formulas live in `src/lib/convert.ts` and guide content in `src/lib/guides.ts`.

## Local development

Use Node.js 22.23.4 or later. Run `npm ci` to install dependencies, then `npm run dev` to start Astro.

## Tests and preview

Run `npm test` for unit tests and `npm run build` to generate `dist/`. Start the built site with `npm run preview -- --host 127.0.0.1 --port 4321`.

In a second terminal, run `npx playwright install chromium` once, then `npm run verify` to check the preview on mobile and desktop.

Ad placeholders are disabled by default. Set `ADS_ENABLED` in `src/config.ts` to `true` and rebuild to reserve space for them.
