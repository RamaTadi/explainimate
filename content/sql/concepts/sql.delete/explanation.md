`DELETE` removes **whole rows** from a table. `WHERE` says which rows; every row where the condition is TRUE is removed.

Why care: deleting the wrong rows is hard to undo. "What does a DELETE without WHERE do?" is a standard fresher question, and it leads straight to "DELETE vs TRUNCATE vs DROP".

```sql
-- orders: 101 30.00 · 102 12.50 · 103 8.00 · 104 45.00
DELETE FROM orders
WHERE amount < 20;
-- DELETE 2   (orders 102 and 103 are gone)
```

**How it works.** The database tests the `WHERE` condition on every row, exactly as a `SELECT` would. Each row where it is TRUE is removed, one row at a time. All other rows stay. PostgreSQL then reports how many rows it removed: `DELETE 2`.

**Whole rows only.** `DELETE` has no column list. It cannot remove "just the amount" of an order. To blank out one value, you change the row instead: `UPDATE orders SET amount = NULL WHERE id = 102;`.

**The missing WHERE.** Leave the `WHERE` out and every row matches:

```sql
DELETE FROM orders;
-- DELETE 4   (the table is now empty)
```

There is no warning. But notice what is left: an **empty table**. Its name, its columns and their data types still exist, so `SELECT * FROM orders;` returns zero rows, and new rows can be inserted again. Removing the table itself is a different command, `DROP TABLE`, covered with `CREATE` and `ALTER`.

**The safe habit** is the same as for `UPDATE`. Run the `WHERE` as a `SELECT` first and look at the rows:

```sql
SELECT * FROM orders WHERE amount < 20;   -- 2 rows: 102 and 103
```

If those are the rows you mean to remove, swap `SELECT *` for `DELETE`, keep the `WHERE` exactly as it was, and check that the reported count is the same. A deleted row can only come back from a backup, or from a transaction you have not yet committed (a later lesson).

> DELETE FROM table WHERE condition removes the whole rows that match. Without WHERE it removes every row but keeps the empty table and its columns. I check the WHERE with a SELECT first and compare the count.
