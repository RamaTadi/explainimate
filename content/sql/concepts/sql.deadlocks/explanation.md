A **deadlock** happens when two transactions each hold a lock the other one needs. Each waits for the other to finish, and neither ever can.

**How one forms.** At the same moment, T1 moves 100 from Asha to Ben while T2 moves 50 from Ben to Asha. An `UPDATE` locks the row it changes until the transaction ends.

```sql
-- T1                                        -- T2
BEGIN;                                       BEGIN;
UPDATE accounts SET balance = balance - 100
WHERE id = 1;          -- locks Asha
                                             UPDATE accounts SET balance = balance - 50
                                             WHERE id = 2;   -- locks Ben
UPDATE accounts SET balance = balance + 100
WHERE id = 2;          -- waits for T2
                                             UPDATE accounts SET balance = balance + 50
                                             WHERE id = 1;   -- waits for T1
```

T1 waits for T2 to release Ben; T2 waits for T1 to release Asha. Drawn as "who waits for whom", the arrows form a **cycle**. Waiting longer cannot fix a cycle.

**What the database does.** PostgreSQL notices when a transaction has waited a short while, looks for a cycle, and breaks it by **aborting one** of the transactions:

```
ERROR:  deadlock detected
```

The aborted transaction is rolled back and its locks are released, so the other one continues and commits. The application must **retry** the aborted transfer. Nothing is corrupted; you only lose time.

**How to avoid them.**
- **Lock in a consistent order.** If every transfer updates the account with the **lower id first**, T2 would also start with Asha. It would wait for T1 at its first step, holding nothing, so no cycle can form.
- **Keep transactions short**, so locks are held briefly and overlaps are rare.
- **Retry on deadlock errors** anyway: in a busy system some will still happen, and a retry usually succeeds at once.

**Judgment for interviews:** a deadlock is not the same as slow lock waiting. Ordinary waiting ends when the holder commits; a deadlock never would, which is why the database must kill one side. When you see deadlock errors in logs, look for two code paths that touch the same rows in opposite orders.

> "A deadlock is a cycle of transactions each waiting for a lock another holds. The database detects it and aborts one, which must retry. Prevent it by locking rows in a consistent order and keeping transactions short."
