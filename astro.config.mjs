// @ts-check
import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';
import react from '@astrojs/react';
import { d1, r2 } from '@emdash-cms/cloudflare';
import { defineConfig } from 'astro/config';
import emdash from 'emdash/astro';

// Production publish invalidates the matching collection/entry tags. A
// shared-data Preview has a separate cache namespace, so keep its TTL short.
const previewBuild = Boolean(process.env.SERIKAT_PREVIEW_DB_ID);
const indexTtl = previewBuild ? { maxAge: 120, swr: 60 } : { maxAge: 86_400, swr: 604_800 };
const detailTtl = previewBuild ? { maxAge: 120, swr: 60 } : { maxAge: 900, swr: 60 };

// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter: cloudflare(),
  i18n: {
    defaultLocale: 'id',
    locales: ['id'],
  },
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },
  cache: {
    provider: cacheCloudflare(),
  },
  routeRules: {
    '/': { ...indexTtl, tags: ['beranda', 'giat', 'praktik', 'all'] },
    '/tentang-kami': { ...indexTtl, tags: ['tentang', 'all'] },
    '/giat': { ...indexTtl, tags: ['giat', 'all'] },
    '/praktik': { ...indexTtl, tags: ['praktik', 'all'] },
    '/mulok': { ...indexTtl, tags: ['mulok', 'all'] },
    '/risalah': { ...indexTtl, tags: ['risalah', 'all'] },
    '/lapak': { ...indexTtl, tags: ['lapak', 'all'] },
    // Explicit public paths only: never opt into caching for CMS/admin/API.
    '/praktik/[slug]': { ...detailTtl, tags: ['praktik', 'karya', 'all'] },
    '/giat/[slug]': { ...detailTtl, tags: ['giat', 'dokumentasi_giat', 'all'] },
    '/mulok/[slug]': { ...detailTtl, tags: ['mulok', 'all'] },
    '/risalah/[slug]': { ...detailTtl, tags: ['risalah', 'all'] },
    '/lapak/[slug]': { ...detailTtl, tags: ['lapak', 'all'] },
    '/karya/[slug]': { ...detailTtl, tags: ['karya', 'praktik', 'all'] },
    '/dokumentasi-giat/[slug]': { ...detailTtl, tags: ['dokumentasi_giat', 'giat', 'all'] },
    '/dokumentasi_giat/[slug]': { ...detailTtl, tags: ['dokumentasi_giat', 'giat', 'all'] },
  },
  integrations: [
    react(),
    emdash({
      database: d1({ binding: 'DB', session: 'auto', coalesce: true }),
      storage: r2({ binding: 'MEDIA' }),
      maxUploadSize: 1024 * 1024,
      toolbar: 'client',
      admin: {
        locales: ['id', 'en'],
        siteName: 'Serikat Suket CMS',
        favicon: '/favicon.svg',
      },
    }),
  ],
  devToolbar: { enabled: false },
});
