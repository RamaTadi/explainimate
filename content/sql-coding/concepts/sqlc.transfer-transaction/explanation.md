**Problem.** Move 100 from account 1 to account 2. Both balances must change, or neither. Refuse the transfer if account 1 has too little money.

| id | owner | balance |
|---|---|---|
| 1 | Asha | 500 |
| 2 | Ben | 200 |

Expected result: Asha 400, Ben 300. The total stays 700.

**Solution**

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100
WHERE id = 1 AND balance >= 100;
-- must report UPDATE 1; if it is UPDATE 0, ROLLBACK
UPDATE accounts SET balance = balance + 100
WHERE id = 2;
-- must report UPDATE 1 as well
COMMIT;
```

**The idea.** A **transaction** is a group of changes that succeeds or fails as one. `BEGIN` opens it. `COMMIT` saves all of its changes in one moment. `ROLLBACK` cancels them all.

Until `COMMIT`, other users still see 500 and 200. If the server stops after the first update, nothing was committed, so the database undoes it and no money is lost.

The condition `balance >= 100` checks the balance and takes the money in **one** statement, so no other transfer can spend the money in between.

**Trap: an update that changes nothing is not an error.** Try to move 600: the condition matches no row and the database answers `UPDATE 0`. If your program goes on, Ben gets 600 that Asha never paid. So the program must read the **row count** after each update and send `ROLLBACK` when it is 0. The same check catches an account id that does not exist.

As a safety net, add the rule `CHECK (balance >= 0)` to the table. Then the database itself refuses any negative balance.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [datacamp.com](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners), [internshala.com](https://internshala.com/blog/sql-coding-interview-questions/).

> I put both updates in one transaction, guard the debit with balance >= amount, check that each update changed one row, and only then commit.
