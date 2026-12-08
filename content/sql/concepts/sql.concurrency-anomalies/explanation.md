Isolation would ideally make every transaction behave as if it ran alone. Real databases relax this to stay fast, and then two transactions running at the same time can interfere. The interference has four classic names.

Bank table `accounts(id, owner, balance)`: Asha 500, Ben 200. T1 and T2 run in different sessions.

**1. Dirty read: reading uncommitted data.** T1 sets Asha to 400 but has not committed. T2 reads 400. Then T1 rolls back. T2 acted on a value that never officially existed. PostgreSQL never allows this; some other databases do at their weakest setting.

**2. Non-repeatable read: the same row changes under you.** T2 reads Asha: 500. T1 updates her to 400 and commits. T2 reads Asha again in the same transaction: 400. One transaction, one row, two different answers.

**3. Phantom read: new rows appear.** T2 counts accounts with `balance >= 100`: 2. T1 inserts Chen with 300 and commits. T2 runs the same count: 3. No row it saw changed; a new row now matches the condition. That new row is the "phantom".

**4. Lost update: one write overwrites another.** Both transactions read Asha's 500, compute a new value in the application, and write it back:

```sql
-- T1 and T2 both run:
SELECT balance FROM accounts WHERE id = 1;       -- 500
-- T1 (withdraw 100) writes and commits:
UPDATE accounts SET balance = 400 WHERE id = 1;
-- T2 (withdraw 50) writes and commits:
UPDATE accounts SET balance = 450 WHERE id = 1;
```

The final balance is 450, but it should be 350. T2 wrote a value based on an old read, so T1's withdrawal disappeared.

**The quick fix for lost updates** is to let the database do the arithmetic on the current value: `SET balance = balance - 50`. The second `UPDATE` waits for the first to commit and then subtracts from 400, giving 350. Isolation levels and locks, in the next lessons, handle the general case.

**Judgment for interviews:** "non-repeatable vs phantom" is the common trap. Non-repeatable is an **existing row changing**; phantom is the **set of matching rows changing**. And a lost update needs no special read: it comes from the everyday read, compute, write pattern.

> "Dirty read: seeing uncommitted data. Non-repeatable read: rereading a row gives a new value. Phantom: rerunning a query returns new rows. Lost update: two read-modify-write cycles overwrite each other."
