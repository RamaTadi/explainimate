S3 buckets are **private by default**: only identities in the owning AWS account that have been given permission can read or write them. Every other kind of access must be granted on purpose.

**Why care:** public buckets that leaked customer data are among the most famous cloud security failures. "How do you make a bucket private?" and "bucket policy vs ACL?" are standard questions.

**The layers**

- **IAM policies** (identity-based) sit on users and roles in your account: "this role may read `reports/*`".
- A **bucket policy** (resource-based) is a JSON policy attached to the bucket. It names *who* (the **principal**) may do what. It is how you let another account, or a service, in.
- **ACLs** (access control lists) are an older, per-object way to grant access. New buckets have them **disabled** (the "bucket owner enforced" setting); keep it that way and use policies.
- **Block Public Access** (BPA) is a set of switches on the account and the bucket that **overrides** any policy or ACL that would make data public. It is on by default.

```json
{"Effect": "Allow",
 "Principal": {"AWS": "arn:aws:iam::222233334444:role/partner"},
 "Action": "s3:GetObject",
 "Resource": "arn:aws:s3:::reports/*"}
```

**How a request is decided**

1. Any matching explicit **Deny**, anywhere, wins.
2. Otherwise the request needs an **Allow**. Within the same account, an allow in either the IAM policy or the bucket policy is enough. From another account, both sides must allow: the bucket policy and that account's own IAM policy.
3. No allow means an implicit deny: "403 Access Denied".
4. If the allow would make the object public, Block Public Access stops it.

**Rules of thumb**

- Keep Block Public Access on. To serve a public website, put CloudFront in front of a private bucket instead.
- Grant the narrowest action and prefix (`s3:GetObject` on `reports/*`, not `s3:*`).
- Use Deny statements as guardrails, for example deny any request not sent over HTTPS.

> Buckets are private by default. Grant access with IAM policies for your own users and roles and a bucket policy for other accounts; an explicit deny always wins, cross-account access needs both sides to allow, ACLs stay disabled, and Block Public Access overrides anything that would make data public.
