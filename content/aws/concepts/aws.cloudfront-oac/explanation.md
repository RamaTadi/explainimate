The safe way to serve files from S3 to the world is: keep the bucket **private**, and let **only CloudFront** read it. Users reach your files through one front door, where HTTPS and filtering also live.

Why care: "How do you keep a bucket private but serve it through a CDN?" is a common fresher question, and a public bucket is one of the most common AWS security mistakes.

**The problem with a public bucket.** If the bucket is public, anyone can skip CloudFront and download straight from S3. They bypass the cache, any filtering, and your HTTPS settings, and you pay S3's data transfer instead of the CDN's.

**OAC (origin access control).**

1. Keep **Block Public Access** on, so the bucket is private. A direct request now gets `403 Access Denied`.
2. Create an OAC and attach it to the distribution's S3 origin. CloudFront now **signs** every request it sends to S3, proving "this is CloudFront, distribution X".
3. Add a **bucket policy** that allows `s3:GetObject` to the CloudFront service, **only when** the request comes from your distribution:

```json
"Principal": { "Service": "cloudfront.amazonaws.com" },
"Action": "s3:GetObject",
"Condition": { "StringEquals": {
  "AWS:SourceArn": "arn:aws:cloudfront::111122223333:distribution/EDFDVBD6EXAMPLE" } }
```

The condition matters: without it, any CloudFront distribution, including someone else's, could read the bucket.

Result: requests through your distribution are allowed; direct requests to S3 are denied.

**HTTPS.** Set the viewer protocol policy to **redirect HTTP to HTTPS**, and attach a certificate for your own domain from **ACM** (AWS Certificate Manager, a free certificate service). The trip from CloudFront to S3 is also HTTPS.

**WAF at the edge.** Attach a **WAF** (web application firewall) web ACL (a list of rules) to the distribution. Rules such as "block requests that look like SQL injection" or "limit each IP to N requests per five minutes" run at the edge, so bad traffic is stopped near the attacker and never reaches your origin.

> Keep the bucket private with Block Public Access, attach an OAC so CloudFront signs its requests, and write a bucket policy that allows only that distribution. Direct S3 access is denied, viewers are forced onto HTTPS, and a WAF on the distribution filters bad requests at the edge.
