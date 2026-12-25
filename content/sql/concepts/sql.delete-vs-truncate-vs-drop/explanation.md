Three commands remove data, and they remove different amounts:
- `DELETE` removes **chosen rows** (or all of them). The table stays.
- `TRUNCATE` removes **all rows at once**. The empty table stays.
- `DROP TABLE` removes **the table itself**, rows and definition together.

Why care: "DELETE vs TRUNCATE vs DROP?" is one of the most asked fresher questions, often followed by "can TRUNCATE be rolled back?".

```sql
DELETE FROM orders WHERE amount < 20;  -- DELETE 2: orders 101, 104 remain
TRUNCATE orders;                      -- every row gone, table still there
DROP TABLE orders;                    -- no orders table any more
```

**DELETE works row by row.** It tests the `WHERE` on each row and removes each match separately, then reports the count. That is what lets it remove just some rows. It is also why emptying a huge table with `DELETE` is slow: millions of rows means millions of single removals.

**TRUNCATE empties the whole table in one action.** It takes no `WHERE`; `TRUNCATE orders WHERE ...` is a syntax error. Instead of visiting rows, it swaps the table's storage for fresh, empty storage. That makes it fast no matter how many rows there were. The table's name, columns and types remain, so you can insert again straight away.

**DROP removes the table.** Afterwards any query on it fails with `relation "orders" does not exist`. You would need `CREATE TABLE` to get it back.

**Can they be undone?** A transaction groups statements: `BEGIN` starts it, `ROLLBACK` undoes everything since `BEGIN`, `COMMIT` makes it permanent (a later lesson covers this). In PostgreSQL, all three commands can be rolled back:

```sql
BEGIN;
TRUNCATE orders;
ROLLBACK;     -- all 4 orders are back
```

Some other databases treat `TRUNCATE` and `DROP` as permanent the moment they run, so in an interview, name the database you mean. Once committed, none of the three can be undone without a backup.

**Which to use?** Remove some rows: `DELETE` with `WHERE`. Empty a table you keep using, such as a staging table: `TRUNCATE`. Get rid of the table for good: `DROP`.

> DELETE removes chosen rows one by one and can use WHERE; TRUNCATE removes all rows at once, fast, keeping the empty table; DROP removes the table itself. In PostgreSQL all three roll back inside a transaction.
