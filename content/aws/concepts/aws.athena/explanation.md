**Amazon Athena** lets you run SQL on files sitting in S3. There are no servers or clusters: you pick a table from the Glue Data Catalog, type a query, and Athena reads the files and returns the answer.

Why care: Athena is billed by **the amount of data each query scans**. "Why is our Athena bill so high?" and "Why Parquet over CSV?" are classic questions, and they have the same answer.

**One query, three layouts.** A table of orders: one year of data, about 1 GB of CSV per day (illustrative numbers). The query:

```sql
SELECT country, SUM(amount)
FROM orders
WHERE dt = '2026-12-01'
GROUP BY country;
```

1. **CSV, no partitions.** Athena cannot know which files hold 1 December, so it reads every file: about **365 GB** scanned.
2. **CSV, partitioned by date.** Files live in folders like `dt=2026-12-01/`, registered as **partitions** in the catalog. The `WHERE dt = …` filter lets Athena skip every other folder. This is **partition pruning**: about **1 GB** scanned.
3. **Parquet, partitioned.** Parquet stores each column separately and compressed. The query needs only `country` and `amount`, 2 of the table's 10 columns, so Athena reads just those: about **0.05 GB** scanned.

Same answer, thousands of times less data read. The query is faster too, because less data moves.

**The levers, in order.**

- Convert to a columnar format such as Parquet (a Glue job can do it).
- Partition by the column most queries filter on, usually date.
- Select only the columns you need; `SELECT *` defeats Parquet.
- Avoid thousands of tiny files: each file adds overhead, so combine them into fewer, larger ones.

**Athena or Redshift?** Athena suits ad hoc questions and occasional reports on the lake: nothing to run, pay per query. When dashboards hit the same large, heavily joined tables all day, a warehouse such as Redshift, built for constant heavy queries, is usually faster and cheaper.

> Athena is serverless SQL over S3, billed per byte scanned. Partitioning lets queries skip folders, and Parquet lets them read only the needed columns, compressed, so the same query can scan thousands of times less data. Use it for ad hoc lake queries; use Redshift for constant heavy dashboards.
