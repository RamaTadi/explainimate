Most AWS waste comes from paying for a resource in a way that doesn't match how it is used. Three **cost levers** fix the mismatch: the size of your servers, the pricing model you pay with, and the storage tier your data sits in.

Why care: "How do you reduce an AWS bill?" is a standard interview question, and these three levers are the core of a good answer.

**1. Rightsizing.** A server with 8 vCPUs (virtual processors) that is busy 12% of the time is oversized: you pay for all 8, all day. Move it to a 2-vCPU size. It is now about half busy, with room to spare. Within an instance family, price scales roughly with size, so the same work costs about a quarter. (Illustrative numbers.)

**2. Pricing models.** Look at how many servers you need over a day:

```
servers needed:  4 all day and night, up to 9 at midday, plus a nightly batch job
4 always-on   → Savings Plan  (commit for 1 or 3 years, big discount)
midday peak   → On-Demand     (pay by the second, no promise)
batch job     → Spot          (spare capacity, deep discount, can be taken back)
```

A **Savings Plan** saves money only if you use all of what you committed, so it covers the steady **baseline**, never the peaks. **Spot** suits work that can be stopped and retried, because AWS can reclaim the server at short notice.

**3. Storage tiers.** Logs are read often in their first weeks, then almost never. A **lifecycle rule** moves them automatically to cheaper tiers as they age, such as S3 Infrequent Access after 30 days and an archive tier after 90. Each tier is cheaper to store but slower or costlier to read back, so only cold data belongs there.

The order matters: delete what nobody uses and rightsize **first**, then commit. A commitment sized to oversized servers locks in the waste for years.

> I match spend to use: rightsize oversized servers, commit only the steady baseline to a Savings Plan, keep peaks On-Demand, run interruptible jobs on Spot, and move cold data to cheaper tiers. I rightsize before committing.
