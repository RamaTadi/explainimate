**Clustering** means writing rows that have similar values into the same files, usually by **sorting** them before the write. It makes the min/max statistics in each file useful, so a filter can skip most files.

Why care: "Partitioning vs clustering?" comes up once interviewers move past partitions, and clustering is how big tables stay fast on columns you cannot partition by.

**The problem.** Parquet files keep the **minimum and maximum** of each column. A query with `WHERE customer_id BETWEEN 400 AND 450` skips any file whose range cannot contain those values. But if rows arrive in random order, every file holds customers from about 1 to 1,000. Every range overlaps the filter, so every file is read.

**Sort, then write.**

```python
(spark.read.parquet("lake/orders/dt=2025-01-01/")
    .orderBy("customer_id")              # sort across all output files
    .write.parquet("lake/orders_sorted/dt=2025-01-01/"))
```

Now file 1 holds customers 1 to 250, file 2 holds 251 to 500, and so on. The same filter overlaps only file 2, so three of four files are skipped. Nothing about the folders changed; only the order of rows did.

**The catch: one sort order helps one column.** Sorted by `customer_id`, every file still holds the full range of `product_id`. A filter on `product_id` reads all files again.

**The Z-order idea.** A **Z-order** (or similar multi-column clustering) mixes two or more columns into one sort order, so rows close in *both* columns land in the same file. Each file then covers a small square of both ranges instead of a thin strip of one. A filter on either column skips a good share of files, though fewer than a pure sort on that one column would.

```sql
-- Delta Lake: rewrite files clustered on two columns
OPTIMIZE orders ZORDER BY (customer_id, product_id);
```

**Partitioning vs clustering.**
- **Partitioning** splits data into folders by a column with few values, like a date. Pruning is exact.
- **Clustering** orders rows inside a partition's files, for columns with many values, like `customer_id`. Skipping relies on min/max statistics.
- They combine: partition by date, cluster by customer inside each day.

**Costs.** Sorting means rewriting files, so it is usually done during compaction. New rows arrive unsorted, so tables need re-clustering from time to time.

> Files store min/max per column. Sorting by a filtered column gives each file a narrow range, so most files are skipped. Z-order clusters on several columns at once. Partition on few-valued columns, cluster on many-valued ones.
