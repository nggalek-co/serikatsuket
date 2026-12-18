## Project

Astro 7 site for **Serikat Suket Angrembuyung**, a multidisciplinary art collective based in Trenggalek, East Java, Indonesia (founded 25 August 2016). All page content is in Bahasa Indonesia — keep it that way unless asked otherwise.

The site is server-rendered on a single Cloudflare Worker with **EmDash CMS** (v1.8.0) embedded:

- Content lives in Cloudflare **D1** (`DB` binding); media in **R2** (`MEDIA` binding); sessions in KV (`SESSION`, injected by the adapter); collaboration Durable Object `EMDASH_ROOMS`; Cloudflare Images binding `IMAGES` for transforms
- Admin UI at `/_emdash/admin/` (React); passkey-first auth with built-in roles (Admin → Subscriber); Indonesian + English admin locales
- Content model, menus, settings, and seed content are defined in `seed/seed.json` (referenced from `package.json#emdash.seed`); media files embedded from `seed/assets/`
- Singleton-style collections: `beranda`, `tentang`, `pengaturan` (non-routable, one entry each, seed `id` = stored ID). Content collections: `giat`, `praktik`, `mulok`, `risalah`, `lapak`
- Pages query EmDash directly (`getEmDashCollection`, `getEmDashEntry`, `getMenu`, `getSiteSettings`); helpers in `src/lib/cms.ts`
- Generated typings for collections live in `emdash-env.d.ts` (gitignored — regenerate with `pnpm dev`)
- `src/data/content.ts` was removed — do not reintroduce hardcoded page content
- Images uploaded to R2 render via `emdash/ui` `<Image>` (which pipes through Astro's `/_image` endpoint); local assets still in `src/assets/` via `astro:assets` (e.g. the logo); `PlaceholderImage.astro` covers items without a cover image
- Global styles in `src/styles/global.css`; fonts (Plus Jakarta Sans, Space Grotesk) load from Google Fonts in `BaseLayout.astro`
- Package manager is **pnpm**

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

Local dev uses miniflare-backed D1/R2/KV under `.cloudflare/state/` (safe to delete to reset). First-run flow:

1. `pnpm dev` — auto-seeds collections/taxonomies/menus from `seed/seed.json`
2. Visit `/_emdash/admin/` — the setup wizard offers the seed's sample content, OR use the dev bypass `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin` which applies the seed and signs in as a dev admin
   - Known quirk: the bypass can 500 once on `Seeded Media Usage indexing failed for <collection>` (per-request D1 query budget). Just retry — it is idempotent and completes on the second call.
3. `EMDASH_ENCRYPTION_KEY` in `.env` (gitignored) encrypts stored secrets — generate with `pnpm exec emdash secrets generate --write .env`

Seed edits: bump content in `seed/seed.json`, then reset `.cloudflare/state/` and re-seed (seed conflicts skip existing rows by default; `pnpm exec emdash seed seed/seed.json --on-conflict update` overwrites — careful). The seed embeds `seed/assets/*` media at build time.

## Deployment

The site deploys to Cloudflare Workers (entrypoint `src/worker.ts`) at `serikatsuket.nggalek.co`.

- Worker config (name, compatibility date, domain, D1/R2/DO bindings, cron trigger) lives in `cloudflare.config.ts`
- Deploy with `pnpm deploy` — runs `astro build && cf deploy --prebuilt`; requires `pnpm exec cf auth login` or `CLOUDFLARE_API_TOKEN`
- `pnpm exec cf deploy --dry-run` validates a deploy locally without credentials
- `cf` requires Node `^22.23 || ^24.22 || ^26.12`
- First production deploy auto-provisions the D1 database `serikatsuket` and R2 bucket `serikatsuket-media`; run the setup wizard at `/_emdash/admin/` on the production domain (passkeys are bound to hostname)
- Route caching: `cacheCloudflare()` provider + `routeRules` in `astro.config.mjs`; EmDash purges by tag on publish

## Content model (seed/seed.json)

- Collections `giat`, `praktik`, `mulok`, `risalah`, `lapak` share: `judul`, `gambar_sampul` (image), `konten` (portableText), `urutan` (manual ordering), `label_placeholder`, `varian_placeholder`, `adalah_placeholder`; `risalah` adds `edisi`/`berkas`; `lapak` adds `harga`/`tautan`
- Taxonomies: `kategori_giat`, `kategori_mulok`, `kategori_lapak`
- `beranda.giat_unggulan` / `beranda.praktik_unggulan` are reference fields selecting featured entries
- Menu `primary` drives the header nav (`is-lower` cssClass marks lowercase items)
- Media uploads are limited to 1 MiB (`maxUploadSize` in `astro.config.mjs`)

## Documentation

Full documentation: https://docs.astro.build and https://docs.emdashcms.com

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
- [Deploying to Cloudflare](https://docs.astro.build/en/guides/deploy/cloudflare/)
