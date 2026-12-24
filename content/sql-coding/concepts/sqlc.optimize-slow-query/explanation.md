**Problem.** This query returns the orders of one day. `ordered_at` has an **index** (a sorted copy of the column that points to the rows), yet the query is slow. Make it fast without changing the result.

```sql
SELECT id, amount
FROM orders
WHERE DATE(ordered_at) = '2026-03-02';
```

| id | amount | ordered_at |
|---|---|---|
| 1 | 40 | 2026-03-03 09:10 |
| 2 | 25 | 2026-03-01 18:30 |
| 3 | 60 | 2026-03-02 08:15 |
| 4 | 35 | 2026-03-04 11:00 |
| 5 | 80 | 2026-03-02 21:40 |
| 6 | 15 | 2026-02-28 14:05 |
| 7 | 50 | 2026-03-05 10:20 |

Expected output: orders 3 (60) and 5 (80).

**Solution**

```sql
SELECT id, amount
FROM orders
WHERE ordered_at >= '2026-03-02'
  AND ordered_at < '2026-03-03';
```

**The idea.** The index is sorted by `ordered_at`. It knows nothing about `DATE(ordered_at)`, so the slow query computes the date of **every** row: a full scan. The rewrite leaves the column alone and asks for a range. The database jumps to the first entry of March 2, reads forward, and stops at March 3.

**Check it.** `EXPLAIN` shows the plan, the steps the database will take. On a large table the plan changes from `Seq Scan` (read everything) to a scan that uses the index.

**Trap: `BETWEEN` for a day.** `BETWEEN '2026-03-02' AND '2026-03-02'` means midnight to midnight, and here it returns 0 rows. Use `>=` the day and `<` the next day.

**Listed in public interview-prep sources:** Fractal; data engineer roles. Sources: [interviewquery.com](https://www.interviewquery.com/interview-guides/fractal-analytics), [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions).

> The function on the indexed column forces a full scan, so I rewrite it as a range on the bare column and confirm with EXPLAIN that the index is used.
