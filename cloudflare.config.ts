import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'serikatsuket',
    compatibilityDate: '2026-12-18',
    domains: ['serikatsuket.nggalek.co'],
  },
});
