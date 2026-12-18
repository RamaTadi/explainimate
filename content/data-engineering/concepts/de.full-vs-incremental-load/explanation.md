A pipeline that copies a source table into a warehouse each night can do it two ways. A **full load** copies every row, every time. An **incremental load** copies only the rows that are new or changed since the last run.

Why care: this choice decides how long your nightly job takes and what it can miss. "Difference between full and incremental load?" is asked in almost every data engineering interview.

**The example.** An `orders` table has 1,000,000 rows. Each night about 100 of them change: 90 new orders and 10 updated ones (illustrative numbers).

```sql
-- full load: empty the copy, then copy everything (1,000,000 rows)
TRUNCATE TABLE wh.orders;
INSERT INTO wh.orders SELECT * FROM src.orders;

-- incremental load: only rows changed since the last run (about 100)
SELECT * FROM src.orders WHERE updated_at > '2026-12-17 02:00';
-- then merge them in: update ids that exist, insert new ids
```

`TRUNCATE` deletes all rows of a table. `updated_at` is a column the source sets whenever a row is written.

**How they differ.**

- The full load's work grows with the **table**. At 10,000,000 rows it copies 10,000,000 a night, even if only 100 changed.
- The incremental load's work grows with the **changes**. It still copies about 100.

**What incremental costs you.**

- It needs a reliable **change marker**, such as `updated_at`, and it must remember where the last run stopped.
- It needs merge logic, so an updated row replaces its old version instead of appearing twice.
- **Deletes are invisible.** A row deleted in the source leaves nothing to copy, so the target keeps it unless you handle deletes separately.

**When a full load is the better choice.**

- The table is small, like a 200-row list of countries.
- The source has no trustworthy change marker.
- It is the first load, or you are rebuilding after a bug.

A common pattern is incremental every night plus an occasional full reload to correct drift.

> A full load replaces the whole target each run: simple and always correct, but its cost grows with the table. An incremental load copies only new or changed rows and merges them: cheap, but it needs a reliable change marker and separate handling of deletes.
