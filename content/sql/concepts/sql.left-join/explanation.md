A **LEFT JOIN** works like an inner join, except that **every row of the left table is kept**, even when it has no match. Where there is no match, the columns from the other table are filled with **NULL**, SQL's marker for "no value here".

Why care: "INNER vs LEFT JOIN?" is the most asked join question, and choosing the wrong one silently loses rows from reports.

**The problem.** "List every customer with their orders, including customers who never ordered." An inner join drops Dana, because she has no orders. The fix is one word:

```sql
SELECT c.name, o.id, o.amount
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id;
-- Asha | 101  | 30.00
-- Asha | 103  |  8.00
-- Ben  | 104  | 45.00
-- Chen | 102  | 12.50
-- Dana | NULL | NULL
```

**Which table is "left"?** The one written before `LEFT JOIN`, here `customers`. The table after it, `orders`, is the right table.

**How it works.**

1. First, the database finds the matching pairs exactly as an inner join does: Asha with 101 and 103, Ben with 104, Chen with 102.
2. Then it checks the left table for rows that found **no partner at all**. Dana is one. She is added **once**, with NULL in every column that would have come from `orders`.

So a LEFT JOIN returns at least as many rows as the left table has. A customer with three orders still appears three times; only customers with **zero** orders get the single NULL-filled row.

**Those NULLs are information.** A NULL `o.id` means "this customer has no orders". Reports often turn it into a readable value, for example showing 0 orders instead of nothing.

**RIGHT JOIN is the mirror.** It keeps every row of the table written **after** it:

```sql
FROM orders AS o
RIGHT JOIN customers AS c
  ON o.customer_id = c.id;   -- same 5 rows
```

`A LEFT JOIN B` and `B RIGHT JOIN A` return the same rows. Most teams write LEFT JOIN only, putting the table whose rows must all be kept first, because it reads more naturally.

> "An inner join keeps only matched pairs. A LEFT JOIN also keeps every left-table row that found no match, filling the right table's columns with NULL. RIGHT JOIN is the same thing with the tables swapped."
