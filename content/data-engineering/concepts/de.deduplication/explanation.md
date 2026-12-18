**Deduplication** means keeping one row per real-world thing when your data holds several. The usual rule in pipelines: **one row per key, the latest one**. A **key** is the column that identifies the thing, such as `order_id`.

Why care: duplicates are everywhere. A retry sends the same row twice, a file is delivered again, or an order is recorded once per status change. "Keep only the latest record per key" is one of the most asked SQL questions in data engineering interviews.

**Two kinds of duplicate.**
- **Exact copies**: every column is identical. `SELECT DISTINCT *` removes them.
- **Versions**: same key, different values (order 101 was `placed`, then `paid`). `DISTINCT` keeps both, because they differ. You need a rule for which one wins.

**The smallest example.**

```sql
-- raw_orders: 101 placed 09:00 · 102 placed 09:01 · 101 paid 09:05
--             103 placed 09:07 · 102 shipped 09:10 · 101 paid 09:05 (resent)
SELECT * FROM (
  SELECT *, ROW_NUMBER() OVER (
           PARTITION BY order_id ORDER BY updated_at DESC) AS rn
  FROM raw_orders
) t
WHERE rn = 1;
-- 101 paid 09:05 · 102 shipped 09:10 · 103 placed 09:07
```

**How it works.**
1. `PARTITION BY order_id` splits the rows into one group per order.
2. `ORDER BY updated_at DESC` sorts each group newest first.
3. `ROW_NUMBER()` numbers the rows in each group 1, 2, 3, and so on.
4. `WHERE rn = 1` keeps the newest row of each group and drops the rest.

The two identical "101 paid" rows tie. One gets 1 and the other 2, so only one survives, and since they are identical it does not matter which. If tied rows could **differ**, add a tie-breaker column to the `ORDER BY` (for example the time the row was loaded), so every run picks the same winner.

**In Spark** the same window works on DataFrames. `dropDuplicates(["order_id"])` also leaves one row per key, but it keeps **any** one of them, not necessarily the latest. Use it only for exact copies.

> To keep the latest record per key, number rows with ROW_NUMBER() OVER (PARTITION BY key ORDER BY updated_at DESC) and keep rn = 1. DISTINCT only removes exact copies. Add a tie-breaker so the winner is deterministic.
