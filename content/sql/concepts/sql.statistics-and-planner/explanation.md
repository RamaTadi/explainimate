The planner picks a plan by **estimating how many rows** each step will produce. Reading the whole table to count them would defeat the purpose, so it uses **statistics**: a small summary the database keeps about every table and column, such as the number of rows, the most common values, and how values are spread across their range.

Statistics are collected by the `ANALYZE` command (not the same thing as `EXPLAIN ANALYZE`). PostgreSQL also runs it automatically in the background once enough rows have changed, but that can lag behind a sudden change.

**A plan that was right yesterday.** On Feb 28 the statistics for `orders` say: a million rows, latest `ordered_on` is 2026-02-28. Today someone runs:

```sql
SELECT *
FROM orders
WHERE ordered_on >= '2026-03-01';
```

According to the statistics, there are no March orders, so the planner estimates about **1 row** and chooses an **index scan**: perfect for a handful of rows.

**Overnight, the data changes.** A bulk import loads **300,000 March orders**. The statistics have not been refreshed yet. The planner still believes "about 1 row" and still picks the index scan, which now jumps to 300,000 rows one by one. The query that took milliseconds takes seconds. Nothing in the query changed.

**How you spot it.** `EXPLAIN ANALYZE` shows `rows=1` estimated against `rows=300000` actual on the scan. Estimated and actual rows **far apart** is the signature of stale or missing statistics.

**The fix.**

```sql
ANALYZE orders;
```

Now the statistics know about March. The planner estimates 300,000 rows, recognises that is a big share of the table, and switches to a **full table scan**, which reads every page once. Fast again.

**Why a plan can change overnight.** Either way, it comes from statistics: the data changed and statistics were refreshed (often correctly flipping the plan), or the data changed and they were **not**, leaving the planner deciding from an outdated picture.

**Judgment for interviews:** the fix is rarely "force the index". Check estimated vs actual rows first, refresh statistics after big loads or deletes (many data pipelines run `ANALYZE` right after loading), then re-check the plan.

> "The planner chooses plans from statistics, not from the live data. After a big change, stale statistics make estimates wrong and the plan bad. I compare estimated vs actual rows in EXPLAIN ANALYZE and run ANALYZE to refresh them."
