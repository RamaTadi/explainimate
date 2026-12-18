An **atomic write** makes a new version of a table appear all at once: readers see the old data or the new data, never a half-written mix. The standard pattern is **write to staging, check, then swap**.

Why care: "How do you stop readers from seeing half-written data?" is a senior pipeline question. The same pattern also protects you when a job crashes.

**The problem with overwriting in place.** A job that rebuilds `sales` deletes the old rows, then writes new ones over several minutes. Meanwhile a dashboard reads an empty or half-filled table. If the job crashes halfway, the old data is gone and the new data is incomplete.

**The pattern.**

1. **Write to staging.** Build the complete new output in a place readers never query: a staging table or a temporary folder. Readers keep using the old `sales`.
2. **Validate.** Check row counts, nulls and totals. If something is wrong, stop here. Nobody ever saw the bad data.
3. **Swap in one step.** Point the name `sales` at the new data with one atomic operation.
4. **Keep the old version briefly**, so you can swap back if a problem shows up, then drop it.

In a database where renames can run inside a transaction (Postgres can), the swap is two renames committed together:

```sql
CREATE TABLE sales_staging AS
SELECT dt, SUM(amount) AS total FROM orders GROUP BY dt;   -- 1. build
SELECT COUNT(*) FROM sales_staging;                         -- 2. check
BEGIN;                                                      -- 3. swap
ALTER TABLE sales RENAME TO sales_old;
ALTER TABLE sales_staging RENAME TO sales;
COMMIT;
```

Other ways to swap: recreate a **view** named `sales` to select from the new table, use a warehouse's table-swap command, or commit through a table format, which builds this pattern in.

**The object storage trap.** In object storage there are no real folders, only files whose names share a prefix. "Renaming a folder" copies each file to the new name and deletes the old one, file by file. A reader can catch it halfway. So on object storage, never swap by renaming a folder. Swap a **pointer** instead: a catalog entry that says which folder is current, a view, or a table format commit.

> Write the full output to a staging location readers don't query, validate it, then switch readers over with one atomic step: a transactional rename, a view or a table format commit. Keep the old version for rollback. Folder renames on object storage aren't atomic.
