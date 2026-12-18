When a job writes its output into a table, it chooses a **write mode**. The three common ones behave very differently when the job runs a second time.

Why care: "Overwrite vs append?" and "How do you avoid duplicates when a job reruns?" are standard questions, and the answer is mostly about picking the mode.

```sql
-- append: adds rows; a rerun adds them again
INSERT INTO sales
SELECT order_id, amount, dt FROM staged_sales WHERE dt = '2025-01-02';

-- overwrite one partition: replaces just that day
INSERT OVERWRITE TABLE sales PARTITION (dt = '2025-01-02')
SELECT order_id, amount FROM staged_sales WHERE dt = '2025-01-02';

-- merge on a key: update rows that match, insert the rest
MERGE INTO sales t
USING (SELECT * FROM staged_sales WHERE dt = '2025-01-02') s
ON t.order_id = s.order_id
WHEN MATCHED THEN UPDATE SET amount = s.amount
WHEN NOT MATCHED THEN INSERT (order_id, amount, dt) VALUES (s.order_id, s.amount, s.dt);
```

**Append** adds the new rows to whatever is there. It is the cheapest mode, but it is not **idempotent** (safe to run twice): a rerun of the same day doubles that day's rows.

**Overwrite** replaces data instead of adding to it. Scope matters:
- **Overwrite one partition** (the day this run owns) is rerun-safe. The day is rebuilt from scratch and other days are untouched.
- **Overwrite the whole table** with one day's data deletes every other day. In Spark, a plain `mode("overwrite")` on a partitioned table does this by default. Name the partition explicitly, or switch Spark's partition overwrite mode to `dynamic` so only the partitions present in the new data are replaced.

**Merge**, also called **upsert**, matches each incoming row to the table by a key such as `order_id`. Matches are updated, new keys are inserted, and nothing is duplicated. It is rerun-safe and also handles single rows that change later, such as an order's status. It costs more, because every incoming key must be looked up.

**Choosing.**

| Mode | Use when |
|---|---|
| Append | each run brings rows never written before, and reruns cannot happen |
| Overwrite partition | the job rebuilds a whole day (or hour) at a time |
| Merge | rows are identified by a key and can change after they are first written |

> Append adds rows, so a rerun duplicates. Overwrite replaces data: rerun-safe when scoped to the partitions the run owns, destructive on the whole table. Merge upserts by key: rerun-safe and handles changed rows, but costs more.
