**HTTP caching** lets a browser keep a copy of a response and reuse it, so it does not download the same file again. Two headers decide how: `Cache-Control` says **how long** the copy is good for, and `ETag` says **which version** it is.

Why care: caching is the cheapest speed-up on the web, and "what does 304 mean?" is a common interview question.

**1. First visit: store it**

```text
GET /app.js

HTTP/1.1 200 OK
Cache-Control: max-age=60
ETag: "v1"
(the file)
```

`max-age=60` means "reuse this for 60 seconds without asking me". The **ETag** (entity tag) is a version label for the content, like a fingerprint: it changes when the file changes.

**2. Within 60 seconds: fresh**

The copy is **fresh**. The browser uses it straight from its cache. No request leaves the machine at all.

**3. After 60 seconds: stale, so revalidate**

The copy is **stale**, but probably still correct. Instead of downloading again, the browser asks "has it changed?" with a **conditional request**:

```text
GET /app.js
If-None-Match: "v1"
```

- Unchanged: the server replies **`304 Not Modified`** with no body. The browser keeps its copy and treats it as fresh for another 60 seconds. Only a few headers travelled.
- Changed: the server replies `200 OK` with the new file and a new ETag, `"v2"`.

**Three Cache-Control values to know**

| value | meaning |
|---|---|
| `max-age=N` | reuse for N seconds without asking |
| `no-cache` | you may store it, but revalidate **before every use** |
| `no-store` | never store it (for sensitive data such as bank pages) |

`no-cache` is the classic trap: it does not mean "do not cache".

Caching applies mainly to `GET`, because a GET only reads. A `POST` changes something, so replaying an old answer would be wrong.

> Cache-Control max-age lets the browser reuse a response without asking. When it goes stale, the browser revalidates with If-None-Match and the ETag; the server answers 304 Not Modified with no body if nothing changed, or 200 with the new version. no-cache means revalidate every time; no-store means never keep it.
