An **upsert** means "update the row if its key already exists, otherwise insert it". In a pipeline you usually upsert a whole batch at once with one **MERGE** statement.

Why care: most tables that hold "the latest version of each thing" (customers, products, accounts) are loaded this way, and "Write a MERGE statement" is a common interview task.

**The setup.** The pipeline first lands today's changed rows in a **staging table**, a temporary table that holds just this batch. Then it merges them into the real table.

```sql
-- customers:          1 Asha Pune · 2 Ben London · 3 Chen Pune
-- staging_customers:  2 Ben Paris · 4 Dana Austin
MERGE INTO customers AS t
USING staging_customers AS s
ON t.id = s.id
WHEN MATCHED THEN
  UPDATE SET city = s.city
WHEN NOT MATCHED THEN
  INSERT (id, name, city) VALUES (s.id, s.name, s.city);
-- customers: 1 Asha Pune · 2 Ben Paris · 3 Chen Pune · 4 Dana Austin
```

**How it works.** For each staging row, the database looks for a target row with the same key, using the `ON` condition.
- **Matched** (id 2 exists): run the `UPDATE`. Ben's city becomes Paris.
- **Not matched** (id 4 is new): run the `INSERT`. Dana is added.
- Target rows with no staging row (Asha, Chen) are left alone.

**Why pipelines like it.** Run the same MERGE again with the same batch and nothing changes: id 2 already says Paris, and id 4 now matches and is updated to the same values. So a retry or rerun is safe: the load is **idempotent**. A plain append would have added Ben and Dana a second time.

**The one trap: duplicate keys in the batch.** If staging holds two rows for id 2 (Paris and Rome), both match the same target row. The database stops with an error, because it cannot tell which one should win. **Deduplicate the batch first**, keeping only the latest row per key.

Engines that store tables as files in a data lake offer the same `MERGE INTO` statement, so the pattern carries over.

> An upsert updates a row if its key exists and inserts it otherwise. In pipelines, land the batch in staging, then MERGE INTO the target ON the key: WHEN MATCHED update, WHEN NOT MATCHED insert. It is safe to rerun, but the batch must have one row per key.
