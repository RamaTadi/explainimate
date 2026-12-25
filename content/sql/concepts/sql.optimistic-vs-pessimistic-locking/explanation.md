Two people change the same row at the same time. Both read Asha's balance (500), both compute a new value, both write. Without care, one change silently overwrites the other (a **lost update**). Two strategies prevent it.

**Pessimistic: assume a conflict, lock first.** Read the row with a lock, so nobody else can change it until you finish:

```sql
BEGIN;
SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;   -- 500, locked
UPDATE accounts SET balance = 400 WHERE id = 1;
COMMIT;
```

A second transaction doing the same **waits** at its `SELECT ... FOR UPDATE`, then reads 400. Safe and simple, but the lock is held until `COMMIT`, so everyone else queues behind you.

**Optimistic: assume no conflict, check when writing.** Add a `version` column. Read without any lock, remember the version, and make the update conditional on it:

```sql
SELECT balance, version FROM accounts WHERE id = 1;     -- 500, version 1

UPDATE accounts
SET balance = 400, version = version + 1
WHERE id = 1 AND version = 1;                           -- UPDATE 1
```

If someone else updated the row in between, its version is now 2, the `WHERE` matches nothing and the database reports **`UPDATE 0`**. Zero rows changed means "you lost the race": re-read the row (400, version 2), recompute, and try again, or show the user that the data changed.

**Choosing.**
- **Pessimistic** when conflicts are **frequent** and the transaction is **short**: a hot counter, stock levels during a sale, money movements.
- **Optimistic** when conflicts are **rare**, or when the time between read and write is **long**. A user editing a form for five minutes cannot hold a database lock that long; a version check costs nothing until a conflict actually happens.

Under heavy contention optimistic locking wastes work on retries.

**Judgment for interviews:** the classic optimistic bug is ignoring the result. The application **must check the affected row count**; an `UPDATE 0` treated as success is a lost update again. Verify it by running two sessions against the same row and asserting that one of them sees zero rows.

> "Pessimistic locking locks the row before changing it, so others wait. Optimistic locking takes no lock and updates only if the version is unchanged; zero rows updated means retry. Pessimistic for frequent conflicts, optimistic for rare ones and long think-time."
