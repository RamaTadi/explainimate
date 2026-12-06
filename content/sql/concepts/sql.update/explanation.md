`UPDATE` changes values in rows that **already exist**. `SET` says which column gets which new value, and `WHERE` says which rows to change.

Why care: an `UPDATE` without `WHERE` is one of the most famous mistakes in SQL. "What happens if you forget the WHERE?" is a classic interview question, and the answer is: every row changes.

```sql
-- customers: 1 Asha Pune · 2 Ben London · 3 Chen Pune · 4 Dana Austin
UPDATE customers
SET city = 'Mumbai'
WHERE id = 3;
-- UPDATE 1   (only Chen now lives in Mumbai)
```

**How it works.** The database goes through the table and tests the `WHERE` condition on each row, exactly as a `SELECT` would. For every row where it is TRUE, it writes the new values from `SET`. Rows that do not match are left alone. PostgreSQL then reports how many rows it changed: `UPDATE 1`.

`SET` can change several columns at once, and the new value can use the row's current values:

```sql
UPDATE orders
SET amount = amount + 5
WHERE customer_id = 1;   -- UPDATE 2: 30.00 → 35.00, 8.00 → 13.00
```

**The missing WHERE.** Leave the `WHERE` out and there is no filter, so **every row matches**:

```sql
UPDATE customers
SET city = 'Mumbai';
-- UPDATE 4   (all four customers now "live" in Mumbai)
```

There is no warning and no "are you sure?". The old cities are overwritten. Getting them back needs a backup, or a transaction you have not yet committed (a transaction groups statements so they can still be undone; a later lesson covers it).

**The safe habit.** Before changing data, run the same `WHERE` as a `SELECT` and look at the rows it returns:

```sql
SELECT * FROM customers WHERE id = 3;   -- 1 row: Chen. Good.
```

Then turn it into the `UPDATE`, and check that the reported count matches what you expected. A count of 4 when you expected 1 means stop.

> UPDATE changes existing rows: WHERE picks the rows, SET gives the new values. Without WHERE, every row is changed, so I run the WHERE as a SELECT first and check the affected-row count.
