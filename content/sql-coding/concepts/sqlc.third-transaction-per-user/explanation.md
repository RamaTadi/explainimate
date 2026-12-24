**Problem.** Return the third transaction of every user, in date order.

| user_id | spend | paid_on |
|---|---|---|
| 1 | 50 | 2026-01-08 |
| 2 | 20 | 2026-01-03 |
| 1 | 30 | 2026-01-02 |
| 1 | 90 | 2026-01-20 |
| 2 | 75 | 2026-01-09 |
| 1 | 40 | 2026-01-15 |
| 2 | 10 | 2026-01-30 |

Expected output:

| user_id | spend | paid_on |
|---|---|---|
| 1 | 40 | 2026-01-15 |
| 2 | 10 | 2026-01-30 |

**Solution**

```sql
SELECT user_id, spend, paid_on
FROM (
  SELECT user_id, spend, paid_on,
    ROW_NUMBER() OVER (
      PARTITION BY user_id ORDER BY paid_on) AS rn
  FROM transactions
) AS numbered
WHERE rn = 3;
```

**The idea.** `PARTITION BY user_id` handles each user separately. Inside a user, `ORDER BY paid_on` sorts from oldest to newest, and `ROW_NUMBER` gives the positions 1, 2, 3 and so on. The outer query keeps position 3. It has to be an outer query because `WHERE` runs before the row numbers exist.

**Trap: `LIMIT 1 OFFSET 2`.** It skips two rows and returns one, but it counts over the **whole table**. Here it returns 50 from January 8, which is user 1's *second* transaction, and nothing for user 2.

Also ask about ties. If two payments can have the same `paid_on`, their order is not fixed. Add a unique column as a second sort key, for example `ORDER BY paid_on, transaction_id`.

**Listed in public interview-prep sources:** Uber; data engineer, data scientist, data analyst roles. Sources: [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions).

> I number each user's transactions by date with ROW_NUMBER, partitioned by user, and keep the rows where the number is 3.
