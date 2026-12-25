An **isolation level** is the setting that decides how much interference from other transactions you accept. SQL defines four. Each one prevents more of the anomalies from the previous lesson, and each costs more in waiting or failed transactions.

You choose it per transaction:

```sql
BEGIN ISOLATION LEVEL REPEATABLE READ;
SELECT balance FROM accounts WHERE id = 1;   -- 500
-- another session sets Asha to 400 and commits
SELECT balance FROM accounts WHERE id = 1;   -- still 500
COMMIT;
```

Under the default level, the second read would return 400.

**The four levels, weakest first** (as the SQL standard defines them):

| level | dirty read | non-repeatable read | phantom read |
|---|---|---|---|
| read uncommitted | possible | possible | possible |
| read committed | prevented | possible | possible |
| repeatable read | prevented | prevented | possible |
| serializable | prevented | prevented | prevented |

**What each one means in practice:**
- **Read committed**: each statement sees the data committed **before that statement started**. Two statements in one transaction can see different data. This is PostgreSQL's default.
- **Repeatable read**: the whole transaction sees one **snapshot** (a frozen view of committed data) taken at its first query. Rereading gives the same answer.
- **Serializable**: the result is the same as if the transactions had run **one at a time**. Anything that could break that is stopped.

**PostgreSQL is stricter than the table.** Its read uncommitted behaves like read committed (no dirty reads ever), and its repeatable read also prevents phantoms.

**The cost.** At repeatable read and serializable, PostgreSQL does not silently overwrite a row another transaction changed after your snapshot. It stops your transaction instead:

```
ERROR:  could not serialize access due to concurrent update
```

The application must then **retry** the whole transaction.

**Judgment for interviews:** stricter is not automatically better. Read committed is right for most work, combined with safe single-statement updates (`SET balance = balance - 50`) or row locks for hot spots. Use repeatable read for reports that must see one consistent picture, and serializable when correctness depends on several reads together, always with a retry loop.

> "Read uncommitted, read committed, repeatable read, serializable: each prevents more anomalies (dirty, non-repeatable, phantom) at the cost of more waiting and retries. PostgreSQL defaults to read committed."
