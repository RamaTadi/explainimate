A transaction starts with `BEGIN` and ends in one of two ways. These are the commands that control it.

- **`COMMIT`**: make every change since `BEGIN` permanent, and visible to everyone else.
- **`ROLLBACK`**: throw away every change since `BEGIN`, as if the transaction never happened.
- **`SAVEPOINT name`**: put a **bookmark** inside the transaction.
- **`ROLLBACK TO SAVEPOINT name`**: undo only the changes made **after** that bookmark. The transaction stays open; earlier changes are kept.

**An example.** We record a new order, then make a mistake:

```sql
BEGIN;
INSERT INTO orders
VALUES (105, 1, 15.00, '2026-03-01');
SAVEPOINT before_discount;
UPDATE orders SET amount = 0
WHERE id = 105;            -- oops, meant a small discount
ROLLBACK TO SAVEPOINT before_discount;
COMMIT;
```

1. `BEGIN` opens the transaction.
2. The `INSERT` adds order 105. It is **provisional**: only this session sees it.
3. `SAVEPOINT` marks "everything up to here is fine".
4. The `UPDATE` wrongly sets the amount to 0.
5. `ROLLBACK TO SAVEPOINT` undoes just the `UPDATE`. Order 105 is back to 15.00, still provisional.
6. `COMMIT` makes the order permanent.

Had we run a plain `ROLLBACK` at step 5 instead, the `INSERT` would be gone too.

Savepoints are useful in long transactions where one step may fail and you want to retry it without starting over. In PostgreSQL this matters because after **any error** inside a transaction, every later statement is refused until you roll back; rolling back to a savepoint lets you recover and continue.

**Autocommit.** Most tools run in **autocommit** mode: if you have not typed `BEGIN`, **each statement is its own transaction** and is committed the moment it succeeds. That is why a lone `UPDATE` in a SQL console is permanent at once, with no undo. Some client libraries do the opposite: they open a transaction for you and wait for an explicit commit. Forget it there and your changes silently disappear when the connection closes.

**Judgment interviewers look for:** knowing which mode your code runs in, and wrapping multi-step changes in an explicit `BEGIN ... COMMIT` rather than trusting autocommit.

> "COMMIT makes the transaction's changes permanent; ROLLBACK discards them all; ROLLBACK TO SAVEPOINT undoes only the work after a bookmark and keeps the transaction open. In autocommit mode every statement outside BEGIN commits on its own."
