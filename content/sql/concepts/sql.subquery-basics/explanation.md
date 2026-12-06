A **subquery** is a complete query written in brackets inside another query. The inner query produces a result, and the outer query uses it as if you had typed that result in by hand.

Why care: "what is a subquery and where can it appear?" is a standard fresher question, and subqueries solve problems a single query can't, like "orders above the average".

**The problem.** Which orders are above the average amount? You can't write `WHERE amount > AVG(amount)`: `WHERE` looks at one row at a time, and aggregates such as `AVG` are not allowed there. You need two steps: compute the average, then filter. A subquery does both in one statement:

```sql
SELECT id, amount
FROM orders
WHERE amount > (SELECT AVG(amount)
                FROM orders);
-- 101 | 30.00
-- 104 | 45.00
```

**How it works.** Think of the inner query running **first**. It returns one value, the average: 23.875. That value then **slots into** the outer query, which now reads `WHERE amount > 23.875`. Orders 101 and 104 pass.

**Three shapes.** What the inner query returns decides where it can go:

1. **One value** (a *scalar* subquery), as above. It fits anywhere a single value fits, such as a comparison. If it accidentally returns several rows, PostgreSQL stops with an error: *more than one row returned by a subquery used as an expression*.
2. **One column of values** (a *list*), used with `IN`, which checks whether a value is in the list:

   ```sql
   SELECT name
   FROM customers
   WHERE id IN (SELECT customer_id FROM orders);
   -- Asha, Ben, Chen   (Dana has no orders)
   ```
3. **A whole table**, used in `FROM` like a stored table. It must be given a name with an alias:

   ```sql
   SELECT t.customer_id, t.total
   FROM (SELECT customer_id, SUM(amount) AS total
         FROM orders
         GROUP BY customer_id) AS t
   WHERE t.total > 20;
   ```

These simple subqueries don't depend on the outer row, so the database can compute them once. Subqueries that refer to the outer row are the next lesson.

> "A subquery is a query nested in brackets inside another query; its result feeds the outer query. It can return one value for a comparison, a list for IN, or a whole table in FROM that needs an alias."
