An IAM role (an identity with permissions but no permanent password or keys) carries **two different policies**:

- **Permission policies**: what the role may do once someone is using it, for example "read the `reports` bucket".
- A **trust policy**: **who is allowed to assume the role** ("put it on" and act as it for a while).

Think of a door to a room. The trust policy is the guest list at the door; the permission policy is what you may touch inside.

**What a trust policy looks like.** It is a resource-based policy (a policy attached to the role itself), so it names a `Principal`, the identity being trusted:

```json
{"Effect": "Allow",
 "Principal": {"AWS": "arn:aws:iam::222233334444:root"},
 "Action": "sts:AssumeRole"}
```

Here the principal is a whole other account (`...:root` means "that account", which then decides which of its own users may use the trust). The number is an example account ID.

**How assuming works.** **STS** (Security Token Service) is the AWS service that hands out temporary credentials.

1. Carol, a user in **account B**, calls STS: "let me assume `auditor` in account A".
2. STS checks the role's trust policy: is account B trusted? Yes. It also checks that Carol's own account allows her to call `sts:AssumeRole` on that role.
3. STS returns **temporary credentials**: a key, a secret, a session token and an expiry time.
4. Carol uses them. Her requests now act as `auditor`, so the role's permission policy decides what she can do in account A.

```python
sts = boto3.client("sts")
r = sts.assume_role(RoleArn="arn:aws:iam::111122223333:role/auditor",
                    RoleSessionName="carol")
creds = r["Credentials"]   # key, secret, token, expiry
```

If Dave from an untrusted account tries the same call, STS refuses at step 2. No credentials, no access.

**Why this design.** Cross-account access needs no shared passwords and no long-lived keys copied between companies or teams. Account A controls who gets in (trust policy) and what they can do (permissions); account B controls which of its people may go. The same mechanism lets AWS services act for you: an EC2 instance's role trusts the EC2 service.

> A role's trust policy says who may assume it; its permission policy says what it can do. Callers ask STS to assume the role, STS checks the trust policy and returns temporary credentials. That is how cross-account access works without sharing keys.
