A **CTE** (common table expression) is a subquery with a name. You write it at the top of a statement with `WITH name AS (...)`, and the rest of the statement can use that name like a table.

Why care: real queries often need the same intermediate result more than once, or several steps in a row. Nesting subqueries inside subqueries quickly becomes unreadable. CTEs are asked about in almost every SQL interview.

**The question:** which customers spent more than the average customer?

```sql
WITH customer_totals AS (
  SELECT customer_id, SUM(amount) AS total
  FROM orders
  GROUP BY customer_id
)
SELECT customer_id, total
FROM customer_totals
WHERE total > (SELECT AVG(total)
               FROM customer_totals);
-- 2 | 45.00
-- 1 | 38.00
```

**How it works.**

1. The `WITH` part defines a temporary result called `customer_totals`: one row per customer with their total, 38.00, 12.50 and 45.00.
2. The main query uses that name **twice**: once as the table it reads rows from, and once inside a small subquery that computes the average total, about 31.83.
3. Customers 1 and 2 are above the average, so they come back.

Without a CTE you would have to write the totals subquery twice, nested inside the query. With it, the logic is written **once**, has a meaningful name, and the query reads top to bottom like steps. You can also define several CTEs in one `WITH`, separated by commas, each able to use the ones before it.

**How long it lives.** A CTE exists only while its one statement runs. Nothing is saved in the database. A following statement such as `SELECT * FROM customer_totals;` fails with `relation "customer_totals" does not exist`. If you need a result to last across statements, you need a view or a temporary table instead.

> A CTE is a named subquery defined with WITH at the top of a statement. The main query can use it like a table, even several times, which makes complex queries readable. It lives only for that one statement.
