**Least privilege** means giving every user, role or app **only the permissions it needs to do its job, and nothing more**: only the needed actions, on only the needed resources.

**A small example.** A reporting app reads files from one S3 bucket (S3 is the AWS file storage service; a bucket is a named container of files) called `reports`. To get it working quickly, someone attaches this policy to the app's role:

```json
{"Effect": "Allow", "Action": "s3:*", "Resource": "*"}
```

`s3:*` means every S3 action and `*` means every resource. The app works. But the role can now also write, overwrite and **delete** every file in every bucket, including `backups` and `customers`, which the app never touches.

**Why that matters.** Permissions you grant are permissions an attacker or a bug can use.

- If the app's credentials leak, the attacker gets everything the role can do.
- If a bug sends a delete to the wrong bucket, AWS happily allows it.

The **blast radius** (how much can be damaged when one thing goes wrong) is the whole account's storage.

**The fix: shrink to what is used.** The app only ever calls `GetObject` (read a file) on `reports`:

```json
{"Effect": "Allow",
 "Action": "s3:GetObject",
 "Resource": "arn:aws:s3:::reports/*"}
```

The `Resource` is an ARN (Amazon Resource Name, the address of a resource); `reports/*` means every file in that bucket. The app behaves exactly as before. The leaked key or buggy delete is now refused, because nothing allows it.

**How to do it in practice.**

1. Find what the identity really calls (read the code, check access logs).
2. Grant just those actions on just those resources.
3. When something legitimately fails with "access denied", add that one permission.
4. Review permissions from time to time; needs change.

**Trade-off.** Tight policies take effort and can break a feature if you miss an action, so test changes. Broad policies are faster to write, but every extra permission is risk you carry for nothing.

> Least privilege: grant only the actions and resources an identity actually needs. The app works the same, but a leaked key or a bug can do far less damage.
