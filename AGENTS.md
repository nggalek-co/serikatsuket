## Project

Static Astro 7 site for **Serikat Suket Angrembuyung**, a multidisciplinary art collective based in Trenggalek, East Java, Indonesia (founded 25 August 2016). All page content is in Bahasa Indonesia — keep it that way unless asked otherwise.

- Pages live in `src/pages/`; shared layout is `src/layouts/BaseLayout.astro`
- Site content (nav labels, program/practice items, editorial cards) is centralized in `src/data/content.ts`
- Images go in `src/assets/` and are served via `astro:assets`; use `src/components/PlaceholderImage.astro` for content items without an image yet
- Global styles in `src/styles/global.css`; fonts (Plus Jakarta Sans, Space Grotesk) load from Google Fonts in `BaseLayout.astro`
- Package manager is **pnpm**

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Deployment

The site deploys to Cloudflare Workers as an assets-only Worker at `serikatsuket.nggalek.co`.

- Worker config (name, compatibility date, custom domain) lives in `cloudflare.config.ts`
- Deploy with `pnpm deploy` — runs `astro build && cf deploy ./dist`; requires `pnpm exec cf auth login` or `CLOUDFLARE_API_TOKEN`
- `pnpm exec cf deploy --dry-run` validates a deploy locally without credentials
- `cf` requires Node `^22.23 || ^24.22 || ^26.12`
- Do NOT add the `@astrojs/cloudflare` adapter — the site is fully static. Only add it if on-demand rendering is introduced

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
- [Deploying to Cloudflare](https://docs.astro.build/en/guides/deploy/cloudflare/)
