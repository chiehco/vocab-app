// The Vite config is type-checked in Node. Only the generated worker uses Cache Storage.
declare const caches: {
  open(name: string): Promise<{
    keys(request: Request, options: { ignoreSearch: boolean }): Promise<readonly Request[]>;
  }>;
};

// Workbox serializes this callback into sw.js. Keep it self-contained.
export async function wordBeastCacheKey({ request, mode }: { request: Request; mode: string }) {
  if (mode !== 'read') return request;

  // Cache.match(ignoreSearch) returns the first match, which can hide a
  // newer response even after a successful background revalidation.
  const cache = await caches.open('wordbeast-images-v1');
  const keys = await cache.keys(request, { ignoreSearch: true });
  const withoutRevision = (url: string) => {
    const parsed = new URL(url);
    parsed.searchParams.delete('v');
    return parsed.href;
  };
  const identity = withoutRevision(request.url);
  let fallback = request;
  for (const key of keys) {
    if (key.url === request.url) return request;
    if (withoutRevision(key.url) === identity) fallback = key;
  }
  return fallback;
}
