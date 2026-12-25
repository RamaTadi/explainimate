An **IAM role** is an identity that has permissions but **no password and no permanent keys**. Instead of logging in as the role, a trusted user, AWS service or server **assumes** it, which means "temporarily acts as it", and receives **temporary credentials** that expire on their own.

**Why it matters: the EC2 example.** An app running on EC2 (a virtual server in AWS) needs to read files from an S3 bucket. The tempting way is to create an IAM user, generate **access keys** (an access key ID plus a secret key, a username and password for programs) and paste them into the app's config:

```python
# risky: a permanent secret in a file
s3 = boto3.client("s3", aws_access_key_id="AKIA...",
                  aws_secret_access_key="...")
```

Those keys **never expire**. If the file is committed to GitHub or the server is copied, whoever finds them can use them until a human notices and deletes them.

**The role way.** You create a role, attach a policy to it ("may read the photos bucket"), and attach the role to the EC2 instance. The code holds no secret at all:

```python
s3 = boto3.client("s3")   # the SDK finds the role's keys
```

**How it works.**

1. The instance assumes the role.
2. AWS hands back temporary credentials: a key, a secret and a session token, with an expiry time.
3. The SDK (software development kit, the AWS library your code calls, such as `boto3`) fetches them automatically and gets fresh ones before they expire.
4. If someone steals a temporary key, it stops working soon after, on its own.

**User vs role.**

- A **user** is one person or program with long-lived credentials.
- A **role** is a hat that trusted identities put on for a while; it carries permissions but no permanent secret. Roles are used for servers, for AWS services calling other services, for people switching into an admin role, and for access from another account.

> A role is an identity with permissions but no permanent credentials. Whoever assumes it gets temporary keys that expire. Give EC2 instances roles instead of access keys, so there is no long-lived secret to leak or rotate.
