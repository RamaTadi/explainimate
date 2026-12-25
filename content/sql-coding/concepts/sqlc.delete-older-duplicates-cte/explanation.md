**Problem.** The same email is stored on several rows. Keep only the row that was updated last and delete the others.

| id | email | city | updated_at |
|---|---|---|---|
| 1 | ana@x.com | Rome | 2026-03-09 |
| 2 | ben@x.com | Oslo | 2026-01-15 |
| 3 | ana@x.com | Pune | 2026-01-02 |
| 4 | cy@x.com | Lima | 2026-02-20 |
| 5 | ben@x.com | Bonn | 2026-02-28 |
| 6 | ana@x.com | Kyiv | 2026-02-11 |

Rows left afterwards: 1 (Rome), 4 (Lima) and 5 (Bonn).

**Solution**

```sql
WITH numbered AS (
  SELECT id, ROW_NUMBER() OVER (
      PARTITION BY email
      ORDER BY updated_at DESC, id DESC) AS rn
  FROM users
)
DELETE FROM users
WHERE id IN (SELECT id FROM numbered WHERE rn > 1);
```

**The idea.** A CTE (common table expression) is a named query at the top. Here it numbers the rows of each email from newest to oldest. The newest row gets 1, and older copies get 2, 3 and so on. The `DELETE` then removes every id with a number above 1. An email with only one row has just number 1, so it stays.

`id DESC` decides when two rows have the same date. Without it, either of them could get number 1.

In PostgreSQL you cannot delete from the CTE itself, so we go back to `users` by id. SQL Server does allow `DELETE FROM numbered WHERE rn > 1`.

**Trap: keeping the highest id.** `WHERE id NOT IN (SELECT MAX(id) ... GROUP BY email)` is shorter, but a high id only means "inserted later". Row 1 was updated in March, after row 6. This query would keep Kyiv and delete Rome, the newest data.

Before deleting, run the CTE with a `SELECT` and look at the rows. Then delete inside a transaction, so you can still undo it.

> In a CTE I number the rows per email from newest to oldest with ROW_NUMBER, then delete every id whose number is above 1.
