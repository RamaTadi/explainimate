Knowing the quality dimensions is half the job. The other half is a pipeline that **checks** the data automatically on every run and decides what to do when a check fails.

Why care: "What checks do you add to a pipeline?" and "Fail the pipeline or quarantine the rows?" are common questions; the second is where judgment shows.

**Row checks: each row on its own.**
- **Not null**: required columns have a value (`order_id`).
- **Range or allowed values**: `amount` between 0 and 10,000; `status` in a known list.
- **Unique**: a key appears once (`order_id`).

```python
checks = {
    "order_id is null":    df["order_id"].isna(),
    "amount out of range": ~df["amount"].between(0, 10_000),
    "duplicate order_id":  df["order_id"].duplicated(),
}
bad = pd.concat([df[m].assign(reason=r) for r, m in checks.items()])
good = df.drop(bad.index)
bad.to_parquet(f"quarantine/orders/{ds}.parquet")
```

Each check is a true/false mask over the rows. Rows that fail go to a **quarantine** table, a holding area for rejected rows, together with the **reason**. They are not deleted: someone can fix them and replay them, and the counts still add up (rows in = rows published + rows quarantined).

**Batch checks: the load as a whole.** Some problems are invisible row by row. If tomorrow's file has 4 rows instead of the usual 1,000, every row can pass every row check. So also check:
- **Row count**: close to normal, for example at least 500.
- **Bad-row share**: rows quarantined under a threshold, for example 1%.
- **Freshness**: the newest data is recent enough.

```python
if len(df) < 500 or len(bad) > 0.01 * len(df):
    raise ValueError("batch failed validation; not publishing")
```

**Fail or quarantine? Follow the scope.**
- A **few bad rows** among many good ones: quarantine them, publish the rest, alert someone.
- The **batch itself looks wrong** (tiny row count, many failures, a missing column): usually an upstream outage or a format change. **Fail the run** and alert. Yesterday's good table stays in place instead of being overwritten by a broken load.

**Where checks go.** Run them after loading into a staging area and **before publishing** to the table people read. A check that runs after the dashboard refreshed only tells you how wrong it already is.

> I add row checks (not null, ranges, unique keys) and batch checks (row count, bad-row share, freshness), all before publishing. A few bad rows go to quarantine with a reason and an alert; a batch that looks wrong fails the run, so bad data never replaces good data.
