/// <reference types="@cloudflare/workers-types" />

import { EmDashWorker } from '@emdash-cms/cloudflare/worker';

export { EmDashRoom, EmDashRoomSite, PluginBridge } from '@emdash-cms/cloudflare/worker';

// Escape hatch for purging the Workers Cache when a stale response is stuck
// (e.g. an error page cached before a fix shipped). EmDash's publish-based
// invalidation only purges by Cache-Tag, which untagged responses lack.
//
//   curl -X POST -H "x-emdash-purge-key: $EMDASH_ENCRYPTION_KEY" \
//     https://serikatsuket.nggalek.co/_emdash-internal/cache-purge
export default class extends EmDashWorker {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/_emdash-internal/cache-purge') {
      if (request.method !== 'POST') return new Response('method not allowed', { status: 405 });
      const key = request.headers.get('x-emdash-purge-key');
      const expected = (this.env as Record<string, unknown>).EMDASH_ENCRYPTION_KEY;
      if (!key || typeof expected !== 'string' || key !== expected) {
        return new Response('forbidden', { status: 403 });
      }
      const cache = this.ctx.cache;
      if (!cache) return new Response('worker cache not enabled', { status: 503 });
      const result = await cache.purge({ pathPrefixes: ['/'] });
      return Response.json(result);
    }
    return super.fetch(request);
  }
}
