An **IAM user** is an identity inside your AWS account for one person or one program. An **IAM group** is a named set of users that share the same permissions.

Why care: "IAM user vs group?" and "access keys vs password?" are classic first-round questions, and leaked access keys cause many real breaches.

**Users and their credentials.** A user can have two kinds of long-term credentials:
- a **password**, to sign in to the Console (the website);
- **access keys**, a pair of an access key ID and a secret access key, used by the CLI and SDKs to sign requests from code.

Give each person their own user, never a shared login, so every action can be traced to one name.

**Groups: permissions for many users at once.** Attaching policies to each user one by one gets messy fast. Instead, attach policies to a group and put users in it:

```
group "developers"  → policy: manage dev servers
group "auditors"    → policy: read audit logs

alice → developers
bob   → developers
carol → developers, auditors
```

Every member **inherits** the group's policies. Carol is in both groups, so she gets both sets combined: she can manage dev servers **and** read audit logs. When bob changes team, you move him to another group; you do not edit his permissions line by line.

**What a group is not.** A group is a container, not an identity. It has no password or keys, it cannot sign in, and it cannot contain other groups. Requests always come from a user (or a role), never from a group.

**The trouble with access keys.** Access keys never expire on their own. If one is pasted into code and pushed to a public repository, anyone can use it until you delete it. So:
- for programs running on AWS, prefer **roles**, which hand out short-lived credentials (covered in a later concept);
- for people, add **MFA** (multi-factor authentication, a second proof such as a phone code);
- rotate or delete keys you no longer need.

**Rule of thumb.** One user per person, permissions through groups, and as few long-lived access keys as possible.

> An IAM user is an identity with long-term credentials: a password for the Console and access keys for the CLI or SDKs. A group is a set of users that inherit its policies; a user in several groups gets their union. Groups cannot sign in.
