A table format makes a folder of files behave like a database table by never editing files in place. Every write adds new data files, then publishes a new **snapshot**: the complete list of files that make up the table at that version.

Why care: "How does Delta Lake or Iceberg give ACID on object storage?" is a common senior question. Object storage (cloud file storage such as S3) cannot change many files at once, yet these tables never show half a write.

**The moving parts.** The table is two things:

- **data files**, usually Parquet, written once and never changed;
- a **commit log**: version 0, 1, 2…, each entry naming the files in that snapshot.

Readers ask the log for the latest version and read only the files it lists.

**Atomic commits.** A writer adding rows first writes a new file, `c.parquet`. Nobody reads it yet, because no snapshot lists it. Then the writer adds log entry v1 = {a, b, c}. Adding that one entry is the **commit**, and it either happens fully or not at all. So the change is all or nothing: the "A" in ACID.

If the writer crashes before the commit, readers still see the old version. The stray files are orphans that a cleanup job deletes later.

**Isolated reads.** A query picks one snapshot when it starts and reads that file list to the end. A commit landing mid-query adds a new version but does not touch the old files, so the query never sees a mix. This is **snapshot isolation**. If two writers commit at once, the second sees the new version, checks for a conflict and retries on top of it.

**Time travel.** Old files stay on disk after newer commits, so you can read an earlier snapshot:

```sql
SELECT COUNT(*) FROM orders VERSION AS OF 1;
-- reads exactly the files listed in v1
```

Teams use it to debug, audit or roll back a bad load. It is not forever: a cleanup job (vacuum or snapshot expiry) deletes files older than a retention period, and after that those versions are gone.

> A table format keeps immutable data files plus a commit log of snapshots. A write adds files, then commits a new snapshot in one atomic step, so failed writes are invisible and readers see one consistent version. Kept old snapshots give time travel until cleanup.
