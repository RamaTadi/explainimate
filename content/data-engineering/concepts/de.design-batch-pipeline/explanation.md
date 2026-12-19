"Design a daily sales pipeline" is a classic senior interview question. A strong answer builds the pipeline **in a fixed order** and says why each block exists.

**0. Clarify requirements.** Source: an `orders` table in the app database. Consumer: a finance dashboard of yesterday's sales per store. Freshness: ready by 06:00. History: any past day can be rebuilt.

**1. Ingest incrementally.** Extract only rows changed since the last run, using a watermark column:

```sql
SELECT * FROM orders WHERE updated_at > :last_watermark;
```

**2. Bronze: raw.** Land the extract unchanged, append-only, partitioned by load date. If a later step has a bug, you replay from here.

**3. Silver: clean.** Cast types, set bad rows aside, and keep only the latest version of each `order_id` with an upsert.

**4. Gold: business-ready.** Aggregate silver into `daily_sales` (date, store, revenue). The dashboard reads only gold.

**5. Schedule.** One daily **DAG**, the scheduler's graph of tasks: extract, bronze, silver, checks, gold, starting at 02:00 with retries.

**6. Make every task idempotent.** Idempotent means running it twice gives the same result as once. A run for 18 December **overwrites** that date's partition instead of appending:

```sql
DELETE FROM gold.daily_sales WHERE order_date = '2026-12-18';
INSERT INTO gold.daily_sales SELECT ... WHERE order_date = '2026-12-18';
```

Run both in one transaction. Now a retry after a crash cannot double count.

**7. Quality checks and alerts.** Before gold is written, check the row count against normal, `order_id` uniqueness, nulls and freshness. If one fails, stop, keep yesterday's good gold, and alert the owner. Wrong numbers are worse than late ones.

**8. Late data and backfills.** A refund can change an order days later. So each run rebuilds the last 3 days of gold, a **lookback window**. When the logic changes, **backfill**: rerun the DAG for past dates. Idempotent tasks make that safe.

Close with trade-offs: a longer lookback catches more late changes but costs more compute. If the business needs fresher numbers, that is a streaming design.

> I clarify sources, consumers and the deadline, then build: incremental ingest, bronze, silver, gold, one daily DAG. Tasks overwrite their date's partition so retries and backfills are safe, and quality checks gate gold with alerts.
