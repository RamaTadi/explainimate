**Cost optimisation** on AWS is a repeating loop: **see** where the money goes, **cut** what is wasted, then **guard** so it doesn't grow back.

Why care: "How do you reduce an AWS bill?" is asked of every cloud engineer. A strong answer has an order and a reason for it, not a list of tricks.

A team's bill (illustrative): $10,000 a month. As one number it tells you nothing.

**1. See.** Put a **tag** on every resource: a `key=value` label such as `team=search` or `env=test`. **Cost Explorer**, the AWS billing chart tool, then splits the bill by service and by tag. Now you know which team, service and environment costs what, and where the waste is.

**2. Cut**, cheapest and safest first:

```
delete idle resources   forgotten servers, unattached disks   $10,000 → $9,000
rightsize               smaller servers for light work         $9,000 → $7,500
commit steady use       Savings Plan for the 24/7 baseline     $7,500 → $6,420
tier storage            cold data to cheaper storage           $6,420 → $5,720
```

(Illustrative amounts.)

- **Rightsizing** means moving a server that uses a tenth of its CPU (processor) to a smaller, cheaper size.
- A **Savings Plan** is a promise to spend a steady amount for 1 or 3 years, in return for a large discount.
- A **storage tier** is a cheaper, slower class of storage for data that is rarely read.

The order matters: **rightsize before you commit**. If you commit first, you promise to pay for oversized servers for years.

**3. Guard.** An **AWS Budget** sets a monthly limit per team or account. It emails the team when actual or forecast spend crosses it. A new mistake, like a test cluster left running, is caught in days instead of at month end.

Then repeat. Usage changes every month, so cost work is never done once.

> I first make spend visible with tags and Cost Explorer, then cut: delete idle resources, rightsize, cover the steady baseline with Savings Plans, and tier cold storage. Rightsizing comes before committing. Budgets alert me when spend drifts.
