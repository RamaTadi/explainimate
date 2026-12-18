An operation is **idempotent** when doing it once or many times leaves the same result. A pipeline job is idempotent when rerunning it for the same input, say the same day, produces exactly the same output: no duplicate rows, no doubled totals.

Why care: jobs run twice all the time. A retry after a timeout, a restart after a crash, a backfill, someone pressing "rerun". "What happens if your job runs twice?" is one of the most asked pipeline questions.

**Not idempotent: blind append.**

```sql
INSERT INTO daily_sales
SELECT dt, SUM(amount) FROM orders
WHERE dt = '2025-01-01' GROUP BY dt;
```

The day's orders add up to 500. Run it twice and `daily_sales` holds two rows for 2025-01-01, so the dashboard shows 1,000.

**Idempotent: replace the slice this run owns.**

```sql
BEGIN;
DELETE FROM daily_sales WHERE dt = '2025-01-01';
INSERT INTO daily_sales
SELECT dt, SUM(amount) FROM orders
WHERE dt = '2025-01-01' GROUP BY dt;
COMMIT;
```

Run it once, twice or ten times: there is one row with 500. `BEGIN` and `COMMIT` wrap both statements in a **transaction**, a group of changes that happen together or not at all, so readers never see the day missing.

**Three ingredients of an idempotent job.**

1. **A fixed input window.** The run is told which day it is for, as a parameter. A job that computes "yesterday" from the clock processes a different day when someone reruns it tomorrow.
2. **Replace or merge, never blindly append.** Overwrite the slice the run owns (delete and insert the day, or overwrite its partition), or merge on a unique key so a repeat updates instead of adding.
3. **Deterministic logic.** The same input must give the same output. Random ids or the current time inside keys break that.

With these in place, a retry, a restart or a backfill is just "run it again", with no cleanup by hand.

> A job is idempotent if running it again for the same input leaves the same output. I pass the date in as a parameter, replace that date's slice or merge on a key instead of appending, and keep the logic deterministic, so reruns and backfills are safe.
