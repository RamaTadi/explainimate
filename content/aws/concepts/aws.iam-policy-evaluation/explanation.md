Several policies can apply to one AWS request at the same time. AWS combines them with **one fixed procedure**, and knowing it is how you answer "why was this allowed?" or debug "access denied".

**The players.**

- **Identity-based and resource-based policies** *grant* permissions (Allow) or block them (Deny).
- A **permissions boundary** is a policy attached to a user or role that sets the **maximum** it can ever do. It grants nothing on its own; it is a ceiling.
- In a multi-account organization, an **SCP** (service control policy) is a similar ceiling for a whole account.

**The order of checks.**

1. **Start at deny.** Nothing is allowed by default.
2. **Any explicit Deny that matches?** Look in every applicable policy. If one matches, the answer is **deny**, and no Allow anywhere can change it.
3. **Does every ceiling allow it?** If a permissions boundary or SCP applies and does not allow the action, **deny**.
4. **Does any policy grant it?** An identity-based or resource-based Allow. If yes, **allow**; if nothing grants it, **implicit deny**.

**A worked example.** A developer role has:

```
identity policy:   Allow s3:*, ec2:*      Deny s3:DeleteBucket
boundary:          Allow s3:*, dynamodb:*
```

| request | stops at | result |
|---|---|---|
| `s3:GetObject` | passes all | allowed |
| `s3:DeleteBucket` | 2, explicit Deny | denied |
| `ec2:RunInstances` | 3, boundary lacks ec2 | denied |
| `dynamodb:GetItem` | 4, nothing grants it | denied |

The role's **effective permissions** are the overlap of grant and ceiling: only S3, minus the `DeleteBucket` guardrail. The boundary allowing DynamoDB does not grant it, and the identity policy allowing EC2 cannot break through the ceiling.

**Why the design is useful.** Explicit Deny is a guardrail that nobody can override with a broader Allow. Boundaries let a team hand out the power to create roles without risking those roles getting more than the ceiling. When debugging, walk the same path: look for a Deny first, then a ceiling, then a missing Allow.

> AWS starts at deny. A matching explicit Deny in any policy always wins; then every ceiling (permissions boundary, SCP) must allow the action; then an identity or resource policy must grant it. Effective permissions are the overlap of grants and ceilings, minus any Deny.
