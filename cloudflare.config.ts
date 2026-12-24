import { bindings, defineConfig, exports, triggers } from 'cf/config';

function previewResource(name: string): string {
  const id = process.env[name];
  if (!id) throw new Error(`Missing preview build variable ${name}`);
  return id;
}

// Preview intentionally uses the current site's shared resources. IDs are
// supplied in Workers Builds preview variables, not committed to source.
// Never run content/schema migrations or editor write tests against it.
export default defineConfig(({ isPreview }) => ({
  worker: {
    name: 'serikatsuket',
    compatibilityDate: '2026-12-18',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './src/worker.ts',
    workersDev: false,
    previewUrls: true,
    // cf Previews must opt into Workers Cache as well as the Astro provider.
    // Keep each deployment (and Preview) isolated; no cross-version cache.
    cache: { enabled: true, crossVersionCache: false },
    domains: isPreview ? [] : ['serikatsuket.nggalek.co'],
    triggers: isPreview ? [] : [
      triggers.scheduled({
        schedule: '* * * * *',
      }),
    ],
    env: {
      DB: bindings.d1(isPreview
        ? { id: previewResource('SERIKAT_PREVIEW_DB_ID') }
        : { name: 'serikatsuket' }),
      MEDIA: bindings.r2({
        name: 'serikatsuket-media',
      }),
      EMDASH_ROOMS: bindings.durableObject({
        worker: 'serikatsuket',
        exportName: 'EmDashRoom',
      }),
      // The adapter supplies SESSION and IMAGES on production; bind the
      // existing namespace explicitly for previews.
      SESSION: isPreview ? bindings.kv({ id: previewResource('SERIKAT_PREVIEW_SESSION_ID') }) : undefined,
      IMAGES: isPreview ? bindings.images() : undefined,
      EMDASH_SITE_URL: bindings.text('https://serikatsuket.nggalek.co'),
      // Fail closed if the Preview expects newer core migrations than live D1.
      EMDASH_MIGRATIONS_MODE: isPreview ? bindings.text('check') : undefined,
    },
    exports: {
      // Preserve caching on the default entrypoint even when the Preview
      // uploader does not propagate the global cache option.
      default: exports.worker({ cache: { enabled: true } }),
      EmDashRoom: exports.durableObject({
        storage: 'sqlite',
      }),
    },
  },
}));
