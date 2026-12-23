When you open an AWS account, AWS creates one identity automatically: the **root user**. You sign in as root with the email address and password used at sign-up. Root can do **everything** in the account, and IAM permission policies (the JSON rules that limit other identities) cannot restrict it.

**What only root can do.** Most work can be done by other identities, but a few account-level tasks need root, for example closing the account or changing some billing and account settings. That full power is exactly the problem.

**Why not use it every day.**

- **The blast radius is the whole account.** If root's password or keys leak, the attacker can delete every server, read every file and run up any bill.
- **You cannot fence it in.** With an IAM user (a separate login inside your account) you can shrink its policy or delete it. Root cannot be limited by a policy, and you cannot simply delete it.
- **Every action is all-or-nothing.** A typo while signed in as root has no safety net.

**A picture.** Root is the building's master key: it opens every door, including the room where you would sell the building. You do not carry the master key around. You lock it in a safe and carry a key that opens only the rooms you need today.

**What to do instead.**

1. Give root a long, unique password and turn on **MFA** (multi-factor authentication: a second proof, such as a code from an app on your phone).
2. Do **not** create access keys for root (keys let programs act as root).
3. Create an IAM user or role for administration, and separate identities with smaller permissions for daily work.
4. Sign in as root only for the rare tasks that need it, then sign out.

**A tiny example.**

```
Alice signs in as root, creates an "admin" role,
turns on root MFA, and stores the root password in a safe.
From then on she signs in through IAM and assumes "admin"
only when she needs it.
```

> The root user has unlimited power over the account and cannot be restricted by IAM policies. Protect it with MFA, give it no access keys, use it only for the few tasks that require it, and do daily work through IAM identities with limited permissions.
