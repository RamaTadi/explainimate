An app on an EC2 instance often needs to call AWS, for example to read a file from S3. The question is **where its credentials come from**. The right answer: an **instance profile**, which attaches an IAM role to the instance.

**Why care.** "How does an EC2 instance get permissions without keys?" is a classic first question. Pasting access keys into code is the classic wrong answer.

**The wrong way.** Long-lived access keys in the code or a config file. They leak through git, logs and backups, and they work until someone remembers to revoke them.

**The right way, piece by piece.**
1. **An IAM role** holds the permissions, such as "may read the `reports` bucket". A role has no permanent keys; whoever is allowed to use it receives short-lived ones.
2. **An instance profile** is a small container that holds one role. EC2 can't attach a role directly, so you attach the profile to the instance. The console creates a profile with the same name whenever you create a role for EC2, which is why many people never notice it exists.
3. **The code has no keys:**

```python
import boto3

s3 = boto3.client("s3")          # no keys anywhere
obj = s3.get_object(Bucket="reports", Key="q3.csv")
```

**Where the keys come from.** The SDK (software development kit, here boto3) searches for credentials in a fixed order. On EC2 it finds them by asking the **instance metadata service**, a local address that only code on that instance can reach. It returns **temporary credentials** for the role, which expire after a few hours.

**Rotation is automatic.** AWS issues fresh credentials before the old ones expire, and the SDK picks them up. Your app never handles a key.

**The request.** The SDK signs the S3 call with the temporary keys. AWS checks the role's policy and allows the read.

**What you gain.**
- Nothing secret is stored on disk or in git.
- Keys rotate by themselves, so a stolen copy soon stops working.
- To change access, edit or detach the role; there are no copies of a key to hunt down.

> An instance profile attaches an IAM role to an EC2 instance. The SDK fetches the role's temporary credentials from the instance metadata service and refreshes them automatically, so the code holds no long-lived keys.
