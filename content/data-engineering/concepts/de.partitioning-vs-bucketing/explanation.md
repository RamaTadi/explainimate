**Partitioning** and **bucketing** both split one table into many files so a query can do less work. They split it in different ways and speed up different queries.

Why care: "What is the difference between partitioning and bucketing?" is one of the most common Spark and data lake interview questions.

**Partitioning: one folder per value.** Partition orders by `dt` (the order date) and every day gets its own folder, such as `dt=2025-01-02/`. The number of folders grows with the number of distinct values. A query with `WHERE dt = '2025-01-02'` opens one folder and skips the rest. That skip is **partition pruning**.

**Bucketing: a fixed number of hashed files.** Bucket the same orders by `customer_id` into 4 buckets and each row goes to file `hash(customer_id) % 4`. There are always 4 files, whether you have ten customers or ten million. Rows of one customer always share a bucket.

**Each helps a different query.**

```sql
-- partitioning helps: reads one date folder
SELECT SUM(amount) FROM orders WHERE dt = '2025-01-02';

-- bucketing helps: bucket i joins bucket i, no shuffle
SELECT * FROM orders o JOIN customers c ON o.customer_id = c.customer_id;
```

The date filter does not help the bucketed layout: any bucket may hold that day's rows, so all are read. The join does not help the partitioned layout: one customer's orders sit in many date folders, so the engine must **shuffle**, sending rows across the network so equal keys meet.

**Choosing.**
- Partition on a column with **few distinct values** that queries filter on, usually a date. Partitioning on `customer_id` would create millions of tiny folders.
- Bucket on a column with **many distinct values** that you join or group on often.
- You can do both: partition by `dt`, then bucket by `customer_id` inside each date folder.

| | Partitioning | Bucketing |
|---|---|---|
| How | folder per value | `hash(key) % N` files |
| Count | grows with distinct values | fixed N |
| Best column | few values, filtered | many values, joined |
| Speeds up | filters (pruning) | joins, group-bys, lookups |

> Partitioning makes a folder per value of a low-cardinality column, so filters skip folders. Bucketing hashes a high-cardinality key into a fixed number of files, so joins on it avoid a shuffle. They are often combined.
