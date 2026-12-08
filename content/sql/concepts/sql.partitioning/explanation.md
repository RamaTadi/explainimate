**Partitioning** splits one big table into smaller physical pieces, called **partitions**, while you keep using the single table name. Each partition holds one range of a chosen column, the **partition key**, for example one month of order dates.

**Why care.** A table with years of orders makes every query, backup and clean-up work on all of it. Most questions, though, ask about a recent slice: "sales last month".

```sql
CREATE TABLE orders (
  id INT,
  customer_id INT,
  amount NUMERIC(10,2),
  ordered_on DATE NOT NULL
) PARTITION BY RANGE (ordered_on);

CREATE TABLE orders_2026_02
  PARTITION OF orders
  FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');
-- ...one such partition per month
```

**How it works.**

1. You still `INSERT INTO orders`. The database looks at `ordered_on` and **routes** the row into the partition whose range contains it. A date with no matching partition is an error.
2. A query that filters on the key reads only the partitions that could match. Skipping the rest is called **partition pruning**.

```sql
SELECT SUM(amount)
FROM orders
WHERE ordered_on >= '2026-02-01'
  AND ordered_on < '2026-03-01';
-- EXPLAIN shows: Seq Scan on orders_2026_02 (January and March are never read)
```

3. Old data leaves cheaply: `DROP TABLE orders_2026_01;` removes a whole month in one quick step, while `DELETE ... WHERE` removes rows one at a time.

**Where it does not help.** A query that does not filter on the key, such as `WHERE customer_id = 1`, must search **every** partition. Partitioning is also not an index: inside each partition you still add indexes (a B-tree on `customer_id`, say) as usual. And every partition lives on the **same server**; spreading rows over several servers is sharding, a different idea.

**Judgment.** Partition only very large tables whose queries almost always filter on one column, usually a date. Pick that column as the key, and check with `EXPLAIN` that the plan really skips partitions.

> "Partitioning splits one big table into pieces by a key, usually date ranges, under one table name. Queries filtering on the key read only matching partitions (pruning), and old data is dropped a partition at a time. It is not an index and not sharding: it is all on one server."
