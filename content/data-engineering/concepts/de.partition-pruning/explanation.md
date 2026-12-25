**Partition pruning** is the query engine skipping whole partitions that cannot match your filter. It compares the filter with the folder names first, and never opens the files in the rest.

Why care: this is the payoff of partitioning. "Why does filtering on the partition column make queries faster?" is a standard fresher question.

**The example.** A `sales` table is partitioned by `dt`, the sale date: one folder per day, `dt=2026-12-01/` to `dt=2026-12-07/`.

```sql
SELECT SUM(amount) FROM sales;                         -- reads 7 of 7 folders
SELECT SUM(amount) FROM sales WHERE dt = '2026-12-03'; -- reads 1 of 7
SELECT SUM(amount) FROM sales
WHERE dt BETWEEN '2026-12-02' AND '2026-12-04';        -- reads 3 of 7
```

**How it works.** Before reading any data, the engine lists the partition folders. Each name carries the value of `dt`. Folders whose value fails the filter are dropped from the plan. Checking a name is nearly free; reading a folder's files is the expensive part. With a year of daily folders, one day's query reads 1 of 365.

**The trap: filter on the partition column itself.** Suppose each row also has `order_time`, the exact moment of the sale, stored inside the files.

```sql
SELECT SUM(amount) FROM sales
WHERE order_time >= '2026-12-03' AND order_time < '2026-12-04';  -- reads 7 of 7
```

It asks for the same day, but the folder names say nothing about `order_time`. The engine cannot rule out any folder, so it reads them all. The fix is to also filter on `dt`:

```sql
WHERE order_time >= '2026-12-03' AND order_time < '2026-12-04'
  AND dt = '2026-12-03';                                         -- reads 1 of 7
```

**Verify, do not assume.** Check the query plan with `EXPLAIN`, which shows how the engine plans to run the query, including which partitions it will read. Or compare the bytes scanned before and after the change.

> Partition pruning means the engine compares the filter with partition folder names and skips folders that cannot match, before opening any file. It only works when the filter is on the partition column itself, so I filter on it directly and confirm with EXPLAIN or bytes scanned.
