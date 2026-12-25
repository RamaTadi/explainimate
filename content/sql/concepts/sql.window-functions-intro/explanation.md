A **window function** computes a value over a set of rows, like an aggregate does, but **keeps every row** and writes the answer beside each one. You make one by adding `OVER ()` after a function such as `SUM`.

Why care: questions like "show each order and its share of the total" need a row-level detail and a group-level number side by side. "What is a window function?" and "GROUP BY vs window function?" are standard interview questions.

**The problem.** An aggregate collapses rows. `SUM(amount)` over the shop's 4 orders returns **one row**, 95.50. Ask for the order ids too and PostgreSQL refuses:

```sql
SELECT id, amount, SUM(amount)
FROM orders;
-- ERROR: column "orders.id" must appear in the GROUP BY clause
--        or be used in an aggregate function
```

Four ids cannot fit into one collapsed row.

**The fix: `OVER ()`.**

```sql
SELECT id, amount,
       SUM(amount) OVER () AS total
FROM orders;
-- id  | amount | total
-- 101 |  30.00 | 95.50
-- 102 |  12.50 | 95.50
-- 103 |   8.00 | 95.50
-- 104 |  45.00 | 95.50
```

`OVER` means "compute this over a **window**", the set of rows the function looks at. Empty brackets mean the window is **all rows of the result**. The sum is computed once over that window, and every row keeps its own columns and gets the total added beside it. Now a share is easy: `100 * amount / SUM(amount) OVER ()` gives 31.4 for order 101.

**When it runs.** Window functions are computed after `WHERE` and `GROUP BY`, as part of `SELECT`. So the window only contains rows that survived the filter: with `WHERE amount > 10`, `COUNT(*) OVER ()` is 3, not 4. It also means you cannot use a window function inside `WHERE`; PostgreSQL says "window functions are not allowed in WHERE". Filter on it in an outer query instead.

**GROUP BY vs window function.** `GROUP BY` returns **one row per group**. A window function returns **one row per input row**, with the group's answer attached. Inside the brackets you can later split the window into groups (`PARTITION BY`) or order it (`ORDER BY`); each has its own lesson.

> A window function computes over a set of rows, called the window, but keeps every row instead of collapsing them. SUM(amount) OVER () puts the grand total beside each order; GROUP BY would return a single row.
