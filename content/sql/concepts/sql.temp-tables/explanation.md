A **temporary table** is a scratch table. It works like a normal table, but only your **session** can see it, and the database drops it automatically when the session ends. A session is one connection to the database, from the moment you connect until you disconnect.

Why care: "What is a temp table, and when is it better than a CTE?" is a common question. The answer is about **how long** each one lives.

```sql
CREATE TEMP TABLE big_orders AS
SELECT id, amount FROM orders
WHERE amount > 20;                    -- 2 rows: 101, 104

SELECT COUNT(*) FROM big_orders;      -- 2
SELECT SUM(amount) FROM big_orders;   -- 75.00
```

**How it works.** `CREATE TEMP TABLE ... AS SELECT` creates the table and fills it with the query's rows in one go. (`CREATE TEMP TABLE name (columns)` creates an empty one, like `CREATE TABLE`.) After that it is an ordinary table: you can query it, insert into it and update it, as many statements in a row as you like.

Two things make it temporary:
- **Private.** Another session that runs `SELECT * FROM big_orders;` gets `ERROR: relation "big_orders" does not exist`. Each session has its own temp tables.
- **Automatic cleanup.** When your session ends, the table is dropped. Nobody has to remember to `DROP` it.

**Compared with a CTE.** A CTE (common table expression) is a named query written with `WITH name AS (...)` at the top of a statement. It exists only **inside that one statement**:

```sql
WITH big AS (SELECT id FROM orders WHERE amount > 20)
SELECT COUNT(*) FROM big;   -- 2
SELECT * FROM big;          -- ERROR: relation "big" does not exist
```

So the rule of thumb is about lifetime:
- Need a named piece of logic in **one** query? Use a CTE.
- Need an intermediate result reused by **several** statements, or built up step by step while you investigate? Use a temp table. It is computed once, and you can inspect it between steps.
- Need data that must outlive your session, or that others must see? Use a real table.

> A temporary table is a real table that only my session can see and that is dropped when the session ends. A CTE lives for one statement; a temp table lives across many statements, so I use it to reuse or inspect an intermediate result.
