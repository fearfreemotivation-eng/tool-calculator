## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Project Rules

- Read `PRODUCT.md` and `DESIGN.md` before UI or content work.
- Keep the site static; reuse components; no unnecessary dependencies.
- Never change routes, H1s, titles, formulas, defaults, presets, reference tables, FAQs, or the 35 weakness fixes without asking first.
- Exact search phrases are not required; cover search intent in natural British English.
- Do not overwrite `DESIGN.md` or `PRODUCT.md` without asking.
- Use `$impeccable` for UI review and `$humanizer` only for guide prose.
- Run tests and the build after changes, and report what was not verified.
