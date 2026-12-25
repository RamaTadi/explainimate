An **IAM policy** is a small JSON document that lists what an identity may and may not do in AWS. IAM (Identity and Access Management) is the AWS service that controls who can do what. You attach a policy to a user, a group or a role, and AWS checks it on **every** request that identity makes.

**A small example.** This policy lets someone read photos but never delete them:

```json
{"Statement": [
 {"Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::photos/*"},
 {"Effect": "Deny",
  "Action": "s3:DeleteObject",
  "Resource": "arn:aws:s3:::photos/*"}
]}
```

Real policies also carry a `"Version"` line, the policy language version; you copy it as is.

**The three parts of a statement:**

- **Effect**: `Allow` or `Deny`.
- **Action**: the API calls it covers, written `service:Operation`, such as `s3:GetObject` (read a file from S3, the AWS file storage service). Wildcards work: `s3:*` means every S3 action.
- **Resource**: which things it covers, named by an **ARN** (Amazon Resource Name), the unique address of a resource. `photos/*` means every object in the `photos` bucket.

An optional **Condition** narrows a statement further, for example "only from this network".

**How a request is checked.** AWS takes the request (who, which action, which resource) and looks for matching statements:

1. `GetObject photos/cat.jpg` matches the Allow, so it is **allowed**.
2. `DeleteObject photos/cat.jpg` matches the Deny, so it is an **explicit deny**.
3. `PutObject photos/cat.jpg` (upload) matches nothing, so it is denied too. This is an **implicit deny**: everything starts denied, and only an Allow opens a door.

**Why the two denies differ.** An implicit deny is just "nobody allowed it yet"; adding an Allow in any attached policy fixes it. An explicit deny is a locked door: **no Allow can override it**. Use Allow to grant access and explicit Deny only for guardrails that must never be bypassed.

> An IAM policy is JSON statements of Effect, Action and Resource. Everything is denied by default (implicit deny), an Allow grants access, and a matching explicit Deny always wins over any Allow.
