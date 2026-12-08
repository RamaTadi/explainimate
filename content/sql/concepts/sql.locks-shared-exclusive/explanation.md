A **lock** is a reservation a transaction places on a row: "this row is mine until I finish". Another transaction that needs a conflicting lock on the same row **waits in line** until the holder commits or rolls back.

**Why you need one.** A withdrawal often reads, checks, then writes: read Asha's balance (500), check it covers 100, write 400. If another withdrawal reads 500 between your read and your write, both write values computed from 500, and one withdrawal is lost. Locking the row **when you read it** closes that gap:

```sql
BEGIN;
SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;   -- 500, row now locked
UPDATE accounts SET balance = 400 WHERE id = 1;
COMMIT;                                                 -- lock released
```

A second session running the same `SELECT ... FOR UPDATE` **waits** at that line. When the first commits, it gets the lock and reads **400**, the up-to-date value, so its own check and write are correct.

**Two kinds of lock.**
- **Exclusive** (write) lock: only one transaction can hold it. `UPDATE` and `DELETE` take it automatically on the rows they change; `SELECT ... FOR UPDATE` takes it on purpose when you plan to change the row.
- **Shared** (read) lock: many transactions can hold it together. `SELECT ... FOR SHARE` means "nobody may change this row while I rely on it". Other shared locks are fine; a writer waits.

| already held → wanted ↓ | shared | exclusive |
|---|---|---|
| shared | both hold it | waits |
| exclusive | waits | waits |

**Plain reads do not wait.** In PostgreSQL an ordinary `SELECT` takes no row lock. It reads the last committed version, even while another transaction holds the row locked. Only writers and locking reads queue up.

**Locks last until the transaction ends.** Not until the statement ends: until `COMMIT` or `ROLLBACK`. A transaction that locks a row and then waits for a slow network call keeps everyone else waiting too.

**Judgment for interviews:** lock only the rows you are about to change, as late as possible, and keep the transaction short. Lock rows in a consistent order to avoid deadlocks (a later lesson).

> "A row lock reserves a row until commit; conflicting requests wait in line. Writes and SELECT FOR UPDATE take exclusive locks, FOR SHARE takes shared ones that coexist; plain SELECTs don't block in PostgreSQL."
