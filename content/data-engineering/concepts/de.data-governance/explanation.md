**Data governance** is the set of rules and responsibilities for a company's data: who owns each dataset, how sensitive it is, who may use it and for what, and how every use is recorded.

Why care: without it, a `customers` table gets copied into a dozen places, anyone can read the email addresses, and nobody can answer "who looked at this data?" That is how data leaks and legal fines happen. "What is data governance?" is a common fresher question.

**The four building blocks.**
1. **Ownership**: every important dataset has a named owner, a team that decides how it may be used and answers questions about it. The owner is recorded in the data catalog.
2. **Classification**: each table or column gets a sensitivity label, for example *internal* or *PII*. **PII** (personally identifiable information) is data that can identify a person, such as an email or phone number.
3. **Access policy**: written rules that say which **role** (a group of people with the same job, like "analyst") may read which classification. The rule of thumb is **least privilege**: each role gets only what its job needs.
4. **Audit**: every request is logged with who asked, for what, when, and whether it was allowed.

**The smallest example.** A policy for `customers`:

```text
role      may read
analyst   internal columns (id, country, signup_date)
support   internal + PII columns (email, phone)
others    nothing
```

An analyst asks for `country`: allowed and logged. The same analyst asks for `email`: denied, because analysts do not need PII for their work, and the denial is logged too. A support agent asks for `email`: allowed, because answering customers needs it. The audit log can now answer "who read emails this month?" in one query.

**Where security fits.** Governance decides the rules; security controls enforce them. Access control applies the policy inside the warehouse or lake, and encryption keeps data unreadable to anyone who bypasses those checks. Both are covered next.

> Data governance means every dataset has an owner, a sensitivity classification, an access policy based on least privilege, and an audit log of who accessed what. Security controls such as access grants and encryption enforce those rules.
