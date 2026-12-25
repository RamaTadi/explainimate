A **static website** is a set of files (HTML pages, JavaScript, images) that is the same for every visitor. On AWS the standard design needs no servers at all: **S3** stores the files, **CloudFront** serves them from near each user, and **Route 53** points your domain at CloudFront.

Why care: "How do you host a static site globally on AWS?" is a common first design question. It tests whether you can connect storage, a CDN and DNS securely.

One request, step by step:

```
browser → Route 53:    "where is example.com?"  → alias record → CloudFront
browser → edge:        GET / over HTTPS           (miss: not cached yet)
edge    → S3 bucket:   signed request (OAC)       → index.html, edge keeps a copy
next visitor → edge:   GET /                      (hit: S3 not touched)
```

The parts:

- **S3 bucket**: AWS file storage. It stays **private**, with public access blocked.
- **CloudFront**: AWS's CDN (content delivery network), cache servers called **edge locations** spread around the world. Users connect to the nearest one, over HTTPS with a certificate attached to CloudFront.
- **Origin access control (OAC)**: CloudFront signs its requests to S3. The bucket policy allows reads **only** from this CloudFront distribution, so anyone requesting the bucket URL directly gets *403 Access Denied*.
- **Route 53**: AWS's DNS service, the internet's name-to-address lookup. An **alias record** maps `example.com` to the CloudFront address.

Deploying means uploading new files to S3. Edges may keep serving old copies until they expire, so you **invalidate** the changed paths (tell CloudFront to drop them), or give changed files new names.

Why this design wins: nothing to patch or scale, fast everywhere because files come from nearby edges, and you pay only for requests and data served. If the site later needs logic, such as a login or a form, that goes in a separate API; the static files stay here.

> I keep the files in a private S3 bucket, serve them through CloudFront with HTTPS, let only CloudFront read the bucket using origin access control, and point the domain at CloudFront with a Route 53 alias record.
