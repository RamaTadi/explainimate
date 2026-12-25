**Bucketing** splits a table into a **fixed number of files**, called buckets, by hashing one column. Every row with the same key lands in the same bucket.

Why care: "Partitioning vs bucketing?" is a classic Spark interview question, and bucketing is how repeated big joins skip their most expensive step.

**Writing a bucketed table (PySpark):**

```python
(orders.write
    .bucketBy(4, "customer_id")     # 4 buckets, keyed by customer_id
    .saveAsTable("orders_bucketed"))
```

**How a row picks its bucket.** A **hash function** turns the key into a number, and the bucket is that number modulo the bucket count: `bucket = hash(customer_id) % 4`. The same key always gives the same number, so all of customer 7's orders end up in one file. There are still exactly 4 buckets, however many customers exist.

**Why it pays off: joins without a shuffle.** To join two big tables, an engine like Spark normally **shuffles**: it sends rows across the network so that rows with the same key meet on the same machine. That is usually the slowest part of a job.

Now bucket `customers` the same way: same column, same hash, 4 buckets. Customer 7 lands in the same bucket number in both tables, say bucket 3. So bucket 3 of `orders` only ever needs bucket 3 of `customers`. Each pair of buckets is joined locally and no rows move. A filter such as `customer_id = 7` can also read just one bucket.

**When to use it.**
- Keys with many distinct values, like `customer_id`, where one folder per value would mean millions of folders.
- Tables joined or grouped by the same key again and again.

**The rules and costs.**
- Both tables need the same key column and the same number of buckets, or the shuffle comes back.
- The bucket count is fixed when you write. Changing it means rewriting the table.
- The engine must know the table is bucketed. Spark uses bucketing only for tables saved with `saveAsTable`, because the bucket count is stored in the table's metadata.

> Bucketing hashes a column into a fixed number of files, so each key always lands in the same bucket. Two tables bucketed on the same key with the same count can be joined bucket by bucket without a shuffle.
