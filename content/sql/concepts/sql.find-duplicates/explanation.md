A **duplicate** is the same value, such as an email, stored on more than one row. Finding duplicates is a grouping question. Removing them needs one extra step: decide which copy to keep.

Why care: "find duplicate emails" and "delete duplicates but keep one" are two of the most common SQL interview tasks.

```sql
-- customers: 1 asha@mail.com · 2 ben@mail.com · 3 asha@mail.com
--            4 chen@mail.com · 5 ben@mail.com · 6 asha@mail.com
SELECT email, COUNT(*)
FROM customers
GROUP BY email
HAVING COUNT(*) > 1;
-- asha@mail.com | 3
-- ben@mail.com  | 2
```

**Finding them.** `GROUP BY email` puts all rows with the same email into one group. `COUNT(*)` counts each group. `HAVING COUNT(*) > 1` keeps only groups with more than one row, so `chen@mail.com` (one row) disappears.

**Removing the extras.** Grouping collapses the rows, so it can't tell you *which* row to delete. Instead, number the rows inside each email group with `ROW_NUMBER()`, a function that gives the rows of each group the numbers 1, 2, 3 in a chosen order:

```sql
DELETE FROM customers
WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (
      PARTITION BY email ORDER BY id) AS rn
    FROM customers) AS ranked
  WHERE rn > 1);
-- DELETE 3   (ids 3, 5 and 6 go; 1, 2 and 4 stay)
```

`PARTITION BY email` restarts the numbering for each email. `ORDER BY id` gives the lowest id number 1, so the oldest row is kept. Every row numbered 2 or more is an extra copy and is deleted.

**Check before you delete.** Run the inner `SELECT ... WHERE rn > 1` on its own first and look at the rows. The count should equal each group's count minus one (2 + 1 = 3 here). Then delete inside a transaction (a group of changes you can still undo with `ROLLBACK`).

**Stop it happening again.** Add a `UNIQUE` constraint on `email`, so the database rejects the next duplicate.

> To find duplicates, GROUP BY the column and keep groups with HAVING COUNT(*) > 1. To delete them, number rows per value with ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...), keep row 1, delete the rest, and add a UNIQUE constraint.
