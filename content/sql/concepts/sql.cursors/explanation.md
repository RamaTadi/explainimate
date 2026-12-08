A **cursor** is a bookmark into the result of a query. You ask for rows one (or a batch) at a time, and the cursor remembers where you stopped.

Why care: "What is a cursor, and why should you avoid it?" is a common question. It is really a question about **set-based thinking**: SQL is designed to work on whole sets of rows in one statement.

**A cursor, step by step.** Job: give 10% off every order under 20.

```sql
BEGIN;
DECLARE cur CURSOR FOR
  SELECT id, amount FROM orders ORDER BY id;

FETCH NEXT FROM cur;          -- 101 | 30.00  (not under 20)
FETCH NEXT FROM cur;          -- 102 | 12.50
UPDATE orders SET amount = amount * 0.9
WHERE CURRENT OF cur;         -- 102 becomes 11.25
FETCH NEXT FROM cur;          -- 103 | 8.00, update it too ...
```

`DECLARE` creates the cursor (in PostgreSQL it must live inside a transaction, hence `BEGIN`). Each `FETCH NEXT` moves the bookmark one row forward and returns that row. `WHERE CURRENT OF cur` means "the row the cursor is on". You keep fetching until a fetch returns no row, then `CLOSE` the cursor.

For four orders that is eight statements: one `DECLARE`, five `FETCH`es (the last one finds nothing) and two `UPDATE`s. For a million orders it is millions of tiny steps. If the loop runs in an application, each step is also a trip over the network.

**The set-based way** describes *which* rows should change and lets the database do them all at once:

```sql
UPDATE orders
SET amount = amount * 0.9
WHERE amount < 20;           -- UPDATE 2
```

One statement, same result: 102 becomes 11.25 and 103 becomes 7.20. The database can use indexes and handle the rows in one pass. Unlearn "for each row, do X"; think "for the rows where Y, set X".

**When a cursor is the right tool.** When a result is too big to hold at once, such as a huge export, a cursor lets the application read it in batches (`FETCH 1000 FROM cur;`) and keeps memory small. Use it to **read** in chunks, not to change rows one by one.

> A cursor is a bookmark that fetches a query's rows one at a time. Looping over rows to update them is slow because it runs one step per row; I write a single set-based statement instead, and keep cursors for streaming very large results in batches.
