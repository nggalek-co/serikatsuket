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
| `/lapak` | Zines, artworks, and merchandise (catalog only — no cart/checkout) |

## Tech

- [Astro](https://astro.build) 7 with `output: "server"` on the `@astrojs/cloudflare` adapter
- [EmDash](https://emdashcms.com) CMS embedded in the same Worker — admin at `/_emdash/admin/`
- Cloudflare **D1** (content) + **R2** (media) + KV sessions + Durable Object rooms — all on one Worker
- pnpm, TypeScript

## Commands

| Command | Action |
| --- | --- |
| `pnpm install` | Install dependencies |
| `pnpm dev` | Start dev server at `localhost:4321` (use `pnpm astro dev --background` for background mode) |
| `pnpm check` | Typecheck (`astro check`) |
| `pnpm seed:validate` | Validate `seed/seed.json` |
| `pnpm doctor` | EmDash health check (`emdash doctor`) |
| `pnpm build` | Build the production site to `./dist/` |
| `pnpm preview` | Preview the production build locally |
| `pnpm deploy` | Build and deploy to Cloudflare Workers |

## Editing content (for organization members)

No GitHub, code, or redeploy needed — everything happens in the CMS:

1. Open **`https://serikatsuket.nggalek.co/_emdash/admin/`** and sign in with your passkey (an Admin creates accounts under **Pengguna**; roles: Admin, Editor, Penulis/Author, Kontributor, Subscriber).
2. Collections in the sidebar map 1:1 to the site: **Giat**, **Praktik**, **Mulok**, **Risalah**, **Lapak**, plus the single pages **Beranda** (homepage), **Tentang Kami**, and **Pengaturan** (footer lines). Field labels and help text are in Bahasa Indonesia.
3. **Published** changes appear on the site immediately — drafts stay private until published.
4. **Urutan** controls card order on listing pages (lower = earlier).
5. Featured homepage items: edit **Beranda → Giat Unggulan / Praktik Unggulan** and pick entries.
6. The navigation menu is **Navigasi Utama** (`primary`); lowercase nav styling uses the `is-lower` CSS class.
7. Images are limited to **1 MiB** per file — export/resize before uploading (e.g. squoosh.app or your phone's "reduce size" share option). Always fill in the alt text field.
8. Entries flagged **adalah_placeholder** are seeded stand-ins — replace their text/image when real content is ready (the `varian_placeholder` pattern disappears once a cover image is set).

## Local development

```sh
cp .env.example .env   # or: pnpm exec emdash secrets generate --write .env
pnpm install
pnpm dev
```

First run auto-seeds the schema; open `/_emdash/admin/` and let the setup wizard install the sample content — or use the dev bypass link printed in the dev server output to sign in as a dev admin without passkey setup (if it 500s once, just retry — it's idempotent). Local data lives under `.cloudflare/state/` — delete it to reset everything.

## Deployment

The site deploys to [Cloudflare Workers](https://workers.cloudflare.com/) as a single Worker (`src/worker.ts`), published on the custom domain **serikatsuket.nggalek.co** (configured in `cloudflare.config.ts`).

```sh
pnpm exec cf auth login   # one-time sign-in, or set CLOUDFLARE_API_TOKEN
pnpm deploy               # astro build && cf deploy --prebuilt
```

- First deploy auto-provisions D1 (`serikatsuket`) and R2 (`serikatsuket-media`) from `cloudflare.config.ts` bindings — no paid resources are created manually.
- After the first deploy, open `/_emdash/admin/` **on the production domain** and complete the setup wizard (passkeys are bound to the hostname, so don't do setup on a preview URL). Choose to install the seed content when offered.
- Set `EMDASH_ENCRYPTION_KEY` as a Worker secret (`pnpm exec wrangler secret put EMDASH_ENCRYPTION_KEY`) — generate one with `pnpm exec emdash secrets generate`.
- `cf` requires Node `^22.23 || ^24.22 || ^26.12`. `pnpm exec cf deploy --dry-run` validates locally without credentials.

## Backups

- **D1 (content):** `pnpm exec wrangler d1 export serikatsuket --remote --output backup.sql` (add `--no-schema` for data only). Point-in-time recovery is also available in the Cloudflare dashboard under D1 → the `serikatsuket` database.
- **R2 (media):** sync the bucket out with `rclone` or the dashboard's object download; or script `wrangler r2 object get` for periodic copies.
- **Schema/content snapshot:** `pnpm exec emdash export-seed` exports the live DB as a seed file that can re-seed a fresh environment.
- The repo's `seed/seed.json` is the recovery baseline for structure + starter content; editor-created content after that lives only in D1/R2 — schedule exports accordingly.

## Re-seeding / migrations

`seed/seed.json` is applied on first request and is idempotent (existing rows are skipped). Schema changes are handled by EmDash's managed migrations (`.emdash/migrations.json` — committed). To re-apply updated seed content locally, wipe `.cloudflare/state/` and restart `pnpm dev`.
