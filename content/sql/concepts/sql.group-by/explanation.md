`GROUP BY` splits the rows into **groups** that share a value, then returns **one result row per group**.

Why care: an aggregate on its own, such as `SUM(salary)`, gives one number for the whole table. Real questions are "per something": total salary per department, orders per customer, sales per month. `GROUP BY` is how you ask them, and "what does GROUP BY do?" is a standard interview opener.

```sql
-- employees: Sales has 3 rows, IT 2, HR 1
SELECT dept, COUNT(*) AS n, SUM(salary) AS total
FROM employees
GROUP BY dept;
-- dept  | n | total
-- Sales | 3 | 12000
-- IT    | 2 | 11000
-- HR    | 1 |  2000
```

**How it works.** Picture three steps.

1. **Bucket.** The database reads each row's `dept` and drops the row into the bucket for that value. Six rows become three buckets: Sales, IT, HR.
2. **Aggregate per bucket.** `COUNT(*)` and `SUM(salary)` now run once for each bucket, not once for the whole table.
3. **Collapse.** Each bucket becomes exactly one output row. Three buckets, three rows.

**The rule that follows.** Every column in `SELECT` must either be in `GROUP BY` or be inside an aggregate. `dept` is fine: every row in the Sales bucket has the same `dept`. But `SELECT dept, name, COUNT(*) ... GROUP BY dept` fails. The Sales bucket holds three names and must produce one row, so the database cannot pick one. PostgreSQL rejects it with "must appear in the GROUP BY clause or be used in an aggregate function". Fix it by grouping by `name` as well, or by aggregating it, for example `MIN(name)`.

**One more trap:** the result rows come back in no guaranteed order. Add `ORDER BY` if order matters.

> GROUP BY puts rows with the same key into a group, runs the aggregates once per group, and returns one row per group. Every selected column must be a grouping key or inside an aggregate, because a group has many values for everything else.
