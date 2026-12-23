An IAM policy attached to a user or role **grants** permissions. Two other kinds of policy never grant anything. They only set a **ceiling**: the most an identity could ever do.

**Service control policy (SCP).** Set in AWS Organizations on an account or an organizational unit (a folder of accounts). It caps **every** user and role in those accounts, including the account's root user. Typical uses are company-wide guardrails: "nobody may turn off CloudTrail", "only these two regions may be used". It does not apply to the organization's management account.

**Permission boundary.** A managed policy attached to **one** user or role as its boundary, not as a grant. It caps just that identity.

**The rule.** An action is allowed only if it is in **all three**: the identity policy allows it, the boundary allows it, and the SCP allows it. An explicit `Deny` in any of them still wins. So effective permission is the **overlap**:

```text
identity policy : s3:GetObject, iam:CreateUser, dynamodb:Query
boundary        : s3:*, sqs:*, iam:*
SCP             : s3:*, sqs:*, dynamodb:*
effective       : s3:GetObject           (only action in all three)
```

`iam:CreateUser` is granted and inside the boundary, but the SCP blocks it. `sqs:*` is inside both ceilings, but nothing grants it, so it is denied. A ceiling never adds permissions.

**Why boundaries exist: safe delegation.** You want developers to create roles for their own Lambda functions without asking the security team each time. Risk: a developer creates a role with full admin rights and uses it, escalating their own power. The fix is to let developers create roles **only if** they attach a boundary you wrote. Whatever policy they then put on the role, it can never exceed the boundary.

**Why SCPs exist: account-wide guardrails.** In an organization with many accounts, an SCP makes a rule true for every account at once, even for admins inside those accounts, who cannot remove it.

**Troubleshooting tip.** "My policy allows it but I get AccessDenied" usually means a ceiling: check the SCPs on the account and the role's boundary.

> Identity policies grant; SCPs and permission boundaries only cap. The SCP caps everyone in an account, the boundary caps one role. An action works only if all three allow it and no explicit deny exists.
