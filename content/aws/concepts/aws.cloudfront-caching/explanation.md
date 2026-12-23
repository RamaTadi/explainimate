Once a CloudFront edge has a copy of a file, it keeps serving that copy for a set time, the **TTL** (time to live), **even if you change the file at the origin**.

Why care: "I deployed a fix, why do users still see the old file?" is the classic CDN question.

**Where the TTL comes from.** The origin sends a `Cache-Control` header with the file, such as `Cache-Control: max-age=86400` ("reuse this for 86,400 seconds", one day). CloudFront uses it, kept within the minimum and maximum TTL set in the distribution's **cache policy**; if the origin sends nothing, a default TTL applies. When it runs out, the edge asks the origin whether the file changed.

**The stale problem.** You upload a fixed `app.js` to S3. The edges still hold the old one, and they will keep serving it until each copy's TTL expires: up to a day here.

**Two ways to update sooner.**

1. **Invalidation**: you ask CloudFront to drop a path, such as `/app.js` or `/*`, from every edge. The next request misses and fetches the new file. It takes seconds to minutes to spread, and beyond a monthly free allowance each path costs money, so keep it for occasional fixes.
2. **Versioned file names** (the usual answer): put a version or content fingerprint in the name, `app.v2.js`. A new name is a brand-new object to the cache, so it is fetched fresh at once. The HTML page that references it gets a short TTL, so it picks up the new name quickly. Versioned files can then have very long TTLs.

**The cache key.** The **cache key** is what the edge uses to decide "is this the same object?". By default it is the URL path. The cache policy can add query strings, headers or cookies. Every value you add splits the cache: with a session cookie in the key, each user gets their own copy, and the **hit ratio** (share of requests served from cache) collapses. Include only what really changes the response, such as a `?size=` parameter on an image.

> An edge serves its copy until the TTL, usually from `Cache-Control`, expires, so origin changes look stale. Invalidate paths for urgent fixes, but prefer versioned file names with long TTLs. Keep the cache key minimal so the hit ratio stays high.
