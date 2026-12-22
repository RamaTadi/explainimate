A CDN edge keeps a copy of your file for as long as the origin told it to. That makes updates tricky: after you deploy a new version, edges can keep serving the old one.

Why care: "How do you update a file already cached on a CDN?" and "What is cache busting?" are common follow-ups to any CDN answer.

**How long an edge keeps a file.** The origin (your own server) sends a header with each file:

```text
Cache-Control: public, max-age=86400
```

`public` means shared caches such as CDN edges may store it. `max-age=86400` means "you may serve this copy for 86,400 seconds (one day) without asking me again". Browsers follow the same header.

**The problem.** You deploy a new `app.css` at noon. The edges cached the old one at 9 a.m., so they serve the old file until 9 a.m. tomorrow. Users see the new HTML with old styles.

**Fix 1: cache busting with versioned filenames.** Put a short **hash** (a fingerprint computed from the file's content) in the name:

```html
<link rel="stylesheet" href="/app.7c1e.css">
```

When the content changes, the build produces a new name, say `app.a93f.css`, and the HTML points at it. A new name is a **new URL** that no edge has seen, so every edge misses and fetches the new file. Nothing has to be deleted.

Because a hashed file never changes, it can be cached for a very long time, such as a year (`max-age=31536000, immutable`). The HTML page that lists the names gets a short cache, or `no-cache` (check with the origin before each use), so users pick up new names quickly.

**Fix 2: purge.** A **purge** (also called invalidation) tells the CDN to delete a path, such as `/app.css`, from every edge. The next request misses and fetches the fresh copy. Use it for emergencies, or for files whose names cannot change. It takes a moment to reach all edges, and it does not clear copies already saved in users' browsers.

> Edges keep a file for its Cache-Control max-age, so a deploy can serve stale files. I put a content hash in static filenames so each version is a new URL cached for a long time, keep HTML cache short, and use a purge only for emergencies.
