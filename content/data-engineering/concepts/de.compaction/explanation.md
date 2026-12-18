**Compaction** rewrites many small data files of a table into a few files of a **target size**, without changing a single row. In a table format such as Delta Lake or Apache Iceberg it is safe to run while people are querying the table.

Why care: senior interviews ask "How do you compact files in a lake table, and what size should they be?"

```sql
-- Delta Lake
OPTIMIZE events WHERE dt = '2025-01-01';
-- Apache Iceberg (Spark)
CALL catalog.system.rewrite_data_files(table => 'db.events');
```

**What the job does, step by step.**

1. **Plan.** Read the latest snapshot (the list of files that make up the table) and pick the small files. Group them into **bins** that add up to about the target size. With a 128 MB target, 12 files totalling 415 MB become bins of 125, 125, 125 and 40 MB.
2. **Rewrite.** For each bin, read its files and write one new file. No snapshot lists the new files yet, so readers do not see them.
3. **Commit.** Add one new snapshot that removes the 12 small files and adds the 4 new ones. It is all or nothing. Queries that started earlier finish on the old snapshot; new queries read 4 files. Same rows, fewer files.
4. **Clean up later.** The small files stay on disk, so time travel to the old snapshot still works. A cleanup job (snapshot expiry or vacuum) deletes them once that snapshot is past the retention period.

**Conflicts.** At commit time the job checks that the files it replaces are still in the latest snapshot. A job that only appended new files does not conflict. If another job deleted or updated rows inside those same files meanwhile, the compaction commit is rejected and that bin is retried.

**Choosing the target size.**
- **Too small** brings back the per-file overhead: listing, opening and reading footers.
- **Too large** leaves fewer files to read in parallel, gives each file a wide min/max range so fewer files can be skipped, and makes rewriting one file costly.
- Common targets are about **128 MB to 1 GB**. Many tables use the format's default.

Run it on a schedule, partition by partition, starting where small files pile up most.

> Compaction bins small files to a target size, writes new files, then atomically commits a snapshot that swaps them in. Rows don't change, readers never see a half state, and old files remain until cleanup.
