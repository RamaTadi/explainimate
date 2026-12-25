Durability promises that once `COMMIT` returns, the change survives a crash. The **write-ahead log** (WAL) is how the database keeps that promise cheaply.

**The problem.** A change is made to a **page** (a fixed-size block of rows) in memory, in the buffer pool. Memory is wiped by a crash. Writing every changed page back to its place in the data files at each `COMMIT` would be slow: the pages are scattered all over the disk.

**The idea: log first, data later.**

```sql
BEGIN;
UPDATE accounts SET balance = 400 WHERE id = 1;  -- page in memory: Asha 400
COMMIT;  -- returns only after the log record is on disk
```

1. Each change is described in a small **log record** ("Asha: 500 → 400") appended to the end of the log. Appending to one file is a single, fast, sequential write.
2. `COMMIT` adds a commit record and waits until the log is **flushed** (forced onto disk). Only then does it return.
3. The changed page stays in memory. The data file on disk still says 500 for a while.
4. Every so often a **checkpoint** writes the changed pages to the data files in bulk. Log records older than the checkpoint are then no longer needed for recovery.

"Write-ahead" is the rule that makes this safe: the log record reaches disk **before** the data page it describes.

**After a crash.** Memory is gone and the data files may be out of date. On restart the database reads the log from the last checkpoint and **replays** (re-applies) each change. Committed work comes back: Asha is 400 again. A transaction with no commit record in the log never committed, so its changes are treated as never having happened.

**Judgment for interviews:** the cost of a commit is mostly the wait for the log flush. That is why a thousand single-row inserts, each in its own transaction, are much slower than one transaction with a thousand inserts: one flush instead of a thousand. Settings that skip waiting for the flush make commits faster but can lose the last moments of committed work in a crash; that is a deliberate trade of durability for speed.

> "Changes go to an append-only log first; COMMIT returns once the log is on disk. Data pages are written later at checkpoints. After a crash the database replays the log, restoring every committed change."
