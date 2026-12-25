A **transaction** is a group of statements that the database treats as **one unit**: either every statement in it takes effect, or none of them does. There is no "half done".

**Why we need it: the bank transfer.** A small `accounts` table:

| id | owner | balance |
|---|---|---|
| 1 | Asha | 500 |
| 2 | Ben | 200 |

Moving 100 from Asha to Ben takes **two** statements:

```sql
UPDATE accounts
SET balance = balance - 100
WHERE id = 1;

UPDATE accounts
SET balance = balance + 100
WHERE id = 2;
```

Now imagine the server crashes, or the second statement fails, **between** the two. Asha has 400, Ben still has 200. 100 has vanished: the total was 700 and is now 600. Each statement was correct on its own; the problem is that only **one** of them happened.

**With a transaction:**

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
UPDATE accounts SET balance = balance + 100 WHERE id = 2;
COMMIT;
```

- `BEGIN` starts the transaction.
- The changes inside are **provisional** until the end.
- `COMMIT` makes all of them permanent **together**.
- If something goes wrong before `COMMIT` (an error, a crash, a lost connection), the database **undoes** every change made since `BEGIN`. You can also undo on purpose with `ROLLBACK`.

So after a crash halfway through, the table is back to 500 and 200. After a successful `COMMIT`, it is 400 and 300. Either way, the total is still 700.

**A second benefit.** While the transaction is in progress, other users do not see its half-done changes. They see the data from before, and after `COMMIT` they see all of it at once.

**When to use one:** whenever several changes only make sense **together**: a transfer, an order plus its order lines, moving stock between warehouses. Judgment interviewers like: ask "what state is the data in if we fail between these two statements?" If the answer is "broken", they belong in one transaction.

> "A transaction groups statements into one all-or-nothing unit: BEGIN, the changes, COMMIT. If anything fails before COMMIT, every change is undone, so data is never left half-updated, like a transfer that debits one account but never credits the other."
