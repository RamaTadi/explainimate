S3 can serve a bucket of files straight to browsers as a **static website**: no server for you to run, patch or scale.

**Why care:** it is the cheapest, simplest way to host a site such as a portfolio, docs or a single-page app. "How would you host a static site on AWS?" is a common first question.

**Static** means S3 hands back files exactly as stored: HTML, CSS, JavaScript, images. No server-side code runs and there is no database. Anything dynamic happens in the browser's JavaScript, which can call APIs hosted elsewhere.

**The smallest example.** A bucket `my-site` holds:

```text
index.html   about/index.html   app.js   404.html
```

1. **Turn on website hosting** for the bucket. Set the **index document** to `index.html` and the **error document** to `404.html`.
2. **Make the files readable by anyone.** Buckets are private by default, so turn off Block Public Access for this bucket and add a bucket policy:

```json
{ "Effect": "Allow", "Principal": "*",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::my-site/*" }
```

S3 now gives the bucket a **website endpoint**, an HTTP address containing `s3-website`.

**How requests are answered.**

- `/` returns `index.html`; `/about/` returns `about/index.html`. The index document fills in folder-like paths.
- `/missing` matches no object, so S3 returns `404.html` with a "not found" status.
- If the files aren't public, every visitor gets **403 Forbidden**. Visitors are anonymous, so only a public-read policy lets them in.

**Limits and the real-world setup.** The website endpoint speaks only HTTP, not HTTPS, and has a long AWS name. Production sites put **CloudFront**, AWS's content delivery network (servers near users that cache content), in front. It adds HTTPS, a custom domain and fast caching, and it can read from a private bucket, so the bucket need not be public at all.

> Enable static website hosting on a bucket, set the index and error documents, and allow public s3:GetObject with a bucket policy. S3 serves files only, over HTTP; put CloudFront in front for HTTPS and a custom domain.
