A cloud data warehouse charges you, in time or money, for the **bytes a query scans**. Most slow or expensive queries simply read far more data than the answer needs.

Why care: "How do you speed up a slow warehouse query?" is a standard interview question, and "scan less" is the core of the answer.

**The example.** An illustrative `events` table holds 2,000 GB: 10 columns, partitioned by `dt`, one partition per day for 365 days.

```sql
SELECT * FROM events;                                -- 2,000 GB scanned
SELECT * FROM events LIMIT 10;                       -- still 2,000 GB
SELECT user_id, page, country FROM events;           -- 600 GB
SELECT user_id, page, country FROM events
WHERE dt >= '2026-12-12';                            -- 11.5 GB (7 of 365 days)
-- table clustered by country:
  AND country = 'IN';                                -- about 1.15 GB
```

**Why each change works.**
- **Columns.** The storage is columnar, so naming 3 of 10 columns reads only those 3.
- **Partitions.** A filter on the partition column lets the engine skip every other day before opening a file.
- **Clustering.** Clustering means the warehouse keeps rows sorted by a chosen column, here `country`. Each storage block then covers a narrow range of countries. The block's min/max statistics show that only one block per day can hold `'IN'`, so the rest are skipped.
- **LIMIT does not help.** It cuts the rows returned, not the columns and partitions read.

**The traps.** A filter on a different column than the partition column, or one that wraps it in a function, can stop pruning. Clustering only helps queries that filter on the clustered column. And re-sorting a big table costs compute too.

**Verify, do not assume.** Before running, check the estimated bytes in a dry run or the query plan. After, read the query profile. Compare the number before and after each change.

> Warehouse cost and time follow bytes scanned. I select only needed columns, filter on the partition column, and cluster by common filter columns so blocks get skipped. LIMIT does not reduce the scan. I confirm each change by comparing bytes scanned.
