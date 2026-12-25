A subquery (a query inside another query) is **uncorrelated** when it can run on its own, and **correlated** when it uses a value from the outer query's current row.

Why care: a correlated subquery behaves like a loop, one run per outer row. Knowing which kind you wrote tells you what the query means and how much work it implies.

**Uncorrelated: runs once.**

```sql
SELECT id, amount
FROM orders
WHERE amount > (SELECT AVG(amount)
                FROM orders);
-- 101 | 30.00
-- 104 | 45.00
```

The inner query mentions nothing from outside, so it can run alone. It runs once and gives one number, 23.875. Then every order is compared with that same number.

**Correlated: runs once per outer row.**

```sql
SELECT c.name,
       (SELECT COUNT(*)
        FROM orders AS o
        WHERE o.customer_id = c.id) AS n_orders
FROM customers AS c;
-- Asha 2 | Ben 1 | Chen 1 | Dana 0
```

Here the inner query uses `c.id`, the id of the customer the outer query is looking at right now. It cannot run alone: PostgreSQL would say `missing FROM-clause entry for table "c"`, because it does not know which customer `c` is.

**How it works.** The outer query walks the customers one row at a time:

1. Asha's row: `c.id` is 1, so the inner query counts orders with `customer_id = 1`: 2.
2. Ben's row: `c.id` is 2: 1 order. Chen's row: 1 order.
3. Dana's row: `c.id` is 4: no orders match, and `COUNT(*)` of no rows is 0.

Four customers, four runs of the inner query, each with a different value plugged in.

**Rule of thumb.** Look for a column from the outer query inside the subquery. If there is one, the subquery is correlated and is evaluated for every outer row. The database is free to find a faster plan, for example by turning it into a join, but the result is always as if it ran the loop.

> An uncorrelated subquery is independent, so it runs once and its result is reused. A correlated subquery refers to the outer row, so it is evaluated once per outer row, like a loop, and cannot run on its own.
