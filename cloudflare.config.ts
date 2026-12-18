import { bindings, defineConfig, exports, triggers } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'serikatsuket',
    compatibilityDate: '2026-12-18',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './src/worker.ts',
    domains: ['serikatsuket.nggalek.co'],
    triggers: [
      triggers.scheduled({
        schedule: '* * * * *',
      }),
    ],
    env: {
      DB: bindings.d1({
        name: 'serikatsuket',
      }),
      MEDIA: bindings.r2({
        name: 'serikatsuket-media',
      }),
      EMDASH_ROOMS: bindings.durableObject({
        worker: 'serikatsuket',
        exportName: 'EmDashRoom',
      }),
      EMDASH_SITE_URL: bindings.text('https://serikatsuket.nggalek.co'),
    },
    exports: {
      EmDashRoom: exports.durableObject({
        storage: 'sqlite',
      }),
    },
  },
});
