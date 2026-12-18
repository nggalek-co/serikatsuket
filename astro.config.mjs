// @ts-check
import cloudflare from '@astrojs/cloudflare';
import { cacheCloudflare } from '@astrojs/cloudflare/cache';
import react from '@astrojs/react';
import { d1, r2 } from '@emdash-cms/cloudflare';
import { defineConfig } from 'astro/config';
import emdash from 'emdash/astro';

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
    '/': { maxAge: 86_400, swr: 604_800, tags: ['beranda', 'giat', 'praktik', 'all'] },
    '/tentang-kami': { maxAge: 86_400, swr: 604_800, tags: ['tentang', 'all'] },
    '/giat': { maxAge: 86_400, swr: 604_800, tags: ['giat', 'all'] },
    '/praktik': { maxAge: 86_400, swr: 604_800, tags: ['praktik', 'all'] },
    '/mulok': { maxAge: 86_400, swr: 604_800, tags: ['mulok', 'all'] },
    '/risalah': { maxAge: 86_400, swr: 604_800, tags: ['risalah', 'all'] },
    '/lapak': { maxAge: 86_400, swr: 604_800, tags: ['lapak', 'all'] },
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
