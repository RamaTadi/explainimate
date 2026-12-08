**MVCC** (multi-version concurrency control) is how PostgreSQL lets people read and write the same rows at the same time without waiting for each other. The trick: a row can exist in **several versions** at once.

**Why it is needed.** If an `UPDATE` overwrote Asha's row in place, a reader arriving mid-transaction would have two bad options: wait until the writer finishes, or read a value that is not committed yet. Both hurt.

**How it works.**

```sql
-- T2 (writer)
BEGIN;
UPDATE accounts SET balance = 400 WHERE id = 1;   -- not committed yet

-- T1 (reader), at the same moment
SELECT balance FROM accounts WHERE id = 1;        -- 500, no waiting
```

1. The `UPDATE` does not touch the old row. It writes a **new version** (balance 400, made by T2) and marks the old version (500) as "replaced by T2".
2. Every transaction reads through a **snapshot**: a record of which transactions had committed when it was taken. A reader sees, for each row, the version that was current in its snapshot.
3. T2 has not committed, so T1 sees the 500 version, **immediately**. Nobody waited.
4. After T2 commits, new snapshots see 400. A repeatable-read transaction that took its snapshot earlier still sees 500 until it ends. Both answers are correct for their snapshot.

This is also how isolation levels work: read committed takes a new snapshot for every statement; repeatable read keeps one for the whole transaction.

**What MVCC does not remove.** Two **writers** of the same row still conflict: a second `UPDATE` of Asha waits for T2's row lock. MVCC frees readers, not concurrent writers.

**The cost: old versions pile up.** The replaced 500 version stays on disk until no snapshot could still need it. Then it is a **dead row**, and a background cleanup called **vacuum** reclaims its space. A transaction left open for hours keeps old versions alive, so tables grow (the next lesson).

**Judgment for interviews:** say both halves: readers and writers do not block each other, **and** the price is extra row versions that must be cleaned up. Heavy update traffic on a table means many dead rows.

> "MVCC keeps several versions of a row. An UPDATE writes a new version, and each transaction reads the version matching its snapshot, so readers and writers don't block each other. Old versions are cleaned up later by vacuum."
