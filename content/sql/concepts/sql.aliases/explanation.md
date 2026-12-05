An **alias** is a temporary name you give to a column or a table inside one query, using the keyword **`AS`**. It changes nothing in the database; it only exists while the query runs.

Why care: aliases make results readable and long queries short, and "can you use a column alias in `WHERE`?" is a classic trick question.

**Column aliases rename a column in the result.** A calculated column otherwise gets a meaningless header:

```sql
SELECT id, amount * 2 AS doubled
FROM orders;
-- id  | doubled
-- 101 | 60.00
-- 102 | 25.00 ...
```

You can also rename plain columns for a friendlier report: `SELECT name AS customer_name FROM customers`. The stored column is still called `name`. (`AS` is optional, `amount * 2 doubled` works too, but writing it makes the intent obvious.)

**Table aliases give a table a short name.** Write it after the table in `FROM`, then put it in front of column names with a dot:

```sql
SELECT o.id, c.name, o.amount
FROM orders AS o
JOIN customers AS c ON o.customer_id = c.id;
```

`JOIN` combines rows from two tables where the `ON` condition matches; it gets its own lessons later. Here the aliases matter because **both tables have an `id` column**. `o.id` means the order's id and `c.id` the customer's, so the database never has to guess. Once a table has an alias, you must use the alias, not the full table name, in that query.

**Where can you use a column alias?** It depends on the order the database runs the parts of a query, which is not the order you write them:

1. `FROM`: find the table.
2. `WHERE`: keep only rows that match a condition.
3. `SELECT`: compute the columns; **aliases are born here**.
4. `ORDER BY`: sort the result.

So `WHERE doubled > 30` fails with *column "doubled" does not exist*: when `WHERE` runs, `doubled` has not been created yet. Repeat the expression instead, `WHERE amount * 2 > 30`. `ORDER BY doubled` works, because sorting happens after `SELECT`.

> "AS gives a temporary name: column aliases rename result columns, table aliases shorten table names and say which table a column comes from. Aliases are created in SELECT, so WHERE can't use them, but ORDER BY can, because it runs afterwards."
