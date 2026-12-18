# Serikat Suket Angrembuyung

Website for **Serikat Suket Angrembuyung (SSA)** — a multidisciplinary art collective founded on 25 August 2016 and based in Trenggalek, East Java, Indonesia. The collective brings together local youth — students, journalists, researchers, filmmakers, artists, and other creative workers — to voice social, cultural, and ecological issues, with a focus on documenting and archiving local knowledge, artworks, and historical sites.

All site content is in Bahasa Indonesia.

## Pages

| Route | Content |
| --- | --- |
| `/` | Landing — collective intro, featured practices and activities |
| `/tentang-kami` | About the collective |
| `/giat` | Programs: Simak Belukar, Mangsa Mangsi, Suran, Ngraseni, Malam Alam, FJTT |
| `/mulok` | Local knowledge (muatan lokal): local wisdom, historical sites, cultural archives |
| `/praktik` | Practices: Rupa (visual art), Sinema (independent film), Zine & other publications |
| `/risalah` | Annual proceedings and print archives |
| `/lapak` | Zines, artworks, and merchandise |

## Tech

- [Astro](https://astro.build) 7 — fully static output, no SSR adapter
- pnpm, TypeScript
- Page/card content is centralized in `src/data/content.ts`
- Images live in `src/assets/` and are optimized through `astro:assets`; `PlaceholderImage.astro` renders placeholders for items without an image

## Commands

| Command | Action |
| --- | --- |
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start dev server at `localhost:4321` (use `pnpm astro dev --background` for background mode) |
| `pnpm build` | Build the production site to `./dist/` |
| `pnpm preview` | Preview the production build locally |
| `pnpm deploy` | Build and deploy to Cloudflare Workers |

## Deployment

The site deploys to [Cloudflare Workers](https://workers.cloudflare.com/) as an assets-only Worker serving `dist/`, published on the custom domain **serikatsuket.nggalek.co** (configured in `cloudflare.config.ts`).

```sh
pnpm exec cf auth login   # one-time sign-in, or set CLOUDFLARE_API_TOKEN
pnpm deploy               # astro build && cf deploy ./dist
```

`cf` requires Node `^22.23 || ^24.22 || ^26.12`. `pnpm exec cf deploy --dry-run` validates the deployment locally without credentials.
