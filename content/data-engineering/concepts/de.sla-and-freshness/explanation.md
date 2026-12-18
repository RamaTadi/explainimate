**Data freshness** is how old the newest data in a table is. An **SLA** is a promise about it to the people who use the data, such as "the sales table is never more than 2 hours old".

Why care: a pipeline can be "green" (no errors) and still be useless, because it ran late. Freshness is how you notice. "What is a data SLA?" and "How do you measure freshness?" are common interview questions.

**Measuring freshness.** Record when each load finished (a `loaded_at` column), and check regularly:

```sql
SELECT now() - MAX(loaded_at) AS data_age FROM sales;
-- 00:42:00   the newest data is 42 minutes old
```

With an hourly pipeline, the age climbs for an hour, then drops back near zero when the next load lands: a sawtooth. Measuring `MAX(event_time)` instead tells you how far behind the real world you are, including delays before your pipeline.

**Three terms.**
- **SLA (service level agreement)**: the promise to data users, for example "at most 2 hours old" or "ready by 7:00 every morning".
- **SLO (service level objective)**: the team's own, stricter target, for example 1.5 hours. Crossing it fires an alert while there is still time to act.
- The measured number itself, here the data age, is sometimes called the **SLI (service level indicator)**.

**What a breach looks like.** The 12:00 load waits for a late upstream file. Nothing fails; the job is simply not done. The age climbs past 1.5 hours: the on-call engineer gets an alert. If it passes 2 hours, the SLA is breached and the dashboard shows the data as stale. Only a freshness check catches this: an alert on failed jobs never fires, because no job failed.

**Good habits.**
1. Agree the SLA with the data users, per table, based on what they really need.
2. Alert on the SLO, before the SLA is broken.
3. Show freshness next to the numbers, for example "updated 42 minutes ago" on the dashboard.

> Freshness is how old a table's newest data is, measured as now minus the latest load or event time. The SLA is the promise to users; the stricter SLO triggers alerts first. Monitor freshness, because a late pipeline breaks the SLA without any job failing.
