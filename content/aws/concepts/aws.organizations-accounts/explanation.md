An **AWS account** is a walled room: permissions, usage limits and the bill stop at its walls. Companies therefore use **many accounts** and manage them together with **AWS Organizations**.

Why care: "why use multiple accounts?" and "what is AWS Organizations?" are common questions, and the answer shows you think about limiting damage.

**The problem with one account.** Put production and development in the same account and a developer's cleanup script with broad permissions can delete the production database. Every person and program shares one room, so one mistake or one leaked key can reach everything. This reach is called the **blast radius**.

**Separate accounts shrink the blast radius.** Give production, development and security their own accounts. A user in the development account has no access to production unless someone grants it on purpose. Each account also gets its own bill and its own usage limits, so one team cannot use up another's.

**AWS Organizations ties them together.**
- A **management account** creates or invites the other accounts, called **member accounts**.
- Accounts are grouped into **OUs** (organizational units), folders in a tree, such as `Prod` and `Dev`.
- **Consolidated billing**: one combined bill for the whole organization, with each account's costs still shown separately.
- **SCPs** (service control policies): guardrails attached to the root, an OU or an account. They flow down to every account beneath.

**How an SCP behaves.** Attach "deny turning off audit logging" to the root. Now even a full administrator inside the production account is refused when they try it. An SCP sets the **maximum** an account can do; it never grants anything. A user still needs their own permissions for every action, and the SCP must also allow it. SCPs do not restrict the management account itself, so keep workloads out of it.

| Scope | Tool |
|---|---|
| inside one account | IAM permissions (who may do what) |
| across many accounts | SCPs (the most anyone there may do) |

**Rule of thumb.** Separate accounts by environment and team, put guardrails on OUs, and keep the management account empty except for administration.

> I use multiple accounts because an account is the strongest isolation boundary for permissions, limits and billing. AWS Organizations groups them into OUs, consolidates billing, and applies SCPs: guardrails that cap what any account below can do, even admins, without granting anything.
