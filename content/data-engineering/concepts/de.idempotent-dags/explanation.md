A DAG run will be run more than once: a retry after a timeout, a rerun after upstream fixes bad data, a backfill of last month. A DAG is **idempotent** when running the same run again leaves the same result as running it once. Designing for that is one of the most common senior orchestration questions.

**The trap.** A daily task loads yesterday's orders:

```sql
INSERT INTO sales
SELECT * FROM raw_orders
WHERE order_date = CURRENT_DATE - 1;
```

The run for 18 December starts just after midnight on 19 December and loads 18 December. Fine. Then upstream fixes bad data for 18 December, and on 21 December you rerun that run. Two bugs show up:
- **It reads the clock.** On 21 December, `CURRENT_DATE - 1` is 20 December. The rerun loads the wrong day, and 18 December stays wrong.
- **It appends.** `INSERT` adds 20 December's rows a second time, so that day's totals double.

**Rule 1: parameterise by the logical date.** Each run has a **logical date**, the day of data it is for. Airflow fills the template `{{ ds }}` with it. The 18 December run now always reads 18 December, whenever it runs.

**Rule 2: replace the slice you own, don't append.** The run owns exactly one day of the target. It deletes that day and inserts it again, inside one **transaction** (a group of statements that takes effect all at once or not at all), so readers never see the day half-written:

```sql
BEGIN;
DELETE FROM sales WHERE order_date = '{{ ds }}';
INSERT INTO sales
SELECT * FROM raw_orders WHERE order_date = '{{ ds }}';
COMMIT;
```

In a data lake, overwriting the day's **partition** (the folder that holds one day) does the same job. A `MERGE` on a unique key works too.

Now run it once, twice or ten times: 18 December holds exactly the corrected rows.

**Keep it deterministic.** The same inputs must give the same output: read only data for the run's interval, never "the latest row" of a table that keeps changing, and never call `now()` inside the logic.

**The payoff.** A retry cannot create duplicates. A 30-day backfill becomes 30 independent runs, each writing only its own day, so they can run in any order or in parallel.

> I make each DAG run own one slice of data, chosen by its logical date, not the clock, and I overwrite that slice instead of appending: delete and insert in a transaction, overwrite the partition, or merge on a key. Then retries, reruns and backfills give the same result.
