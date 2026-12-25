An **open table format** turns a folder of Parquet files into a real table. It adds a small **log**, stored next to the data files, that records exactly which files make up each version of the table. Delta Lake, Apache Iceberg and Apache Hudi are the three well-known ones.

Why care: "What is the difference between a Parquet file and a Delta table?" and "What problem do table formats solve?" are common questions about lakehouses.

**The problem with a plain folder.** Without a format, a "table" is just "every file in the folder". Say `orders/` holds two files of 100 rows each. A job adds three more files and crashes after writing two of them. Every reader now counts 400 rows: neither the old 200 nor the new 500. Readers can also see files while a job is still writing them.

**The fix: write files first, then commit one log entry.**

1. The writer writes its new Parquet files. Nobody reads them yet.
2. It **commits** by adding one new entry to the log, such as "version 1: add part-3, part-4, part-5". That single step is what makes the change visible.
3. Readers open the newest log entry and read **only the files it lists**.

If the job crashes before step 2, its files are orphans that no version lists. Readers still see version 0, and a cleanup job deletes the orphans later. The change happens **all at once or not at all**: the atomic part of ACID (the database guarantees: atomicity, consistency, isolation, durability).

**Time travel.** Old log entries are kept, so you can read the table as it was:

```sql
SELECT COUNT(*) FROM orders VERSION AS OF 0;   -- 200
SELECT COUNT(*) FROM orders;                   -- 500
```

That helps with audits, debugging and undoing a bad load.

**Updates and deletes** use the same trick: rewrite the affected files, then commit one log entry that swaps the new files in and the old ones out.

The three formats store the log differently (Delta keeps numbered commit files, Iceberg keeps metadata files that point to snapshots, Hudi keeps a timeline), but the idea is the same.

> A table format such as Delta, Iceberg or Hudi adds a log on top of Parquet files that lists which files form each table version. Writers commit by adding one log entry, so changes are atomic, crashed writes stay invisible, and old versions remain readable.
