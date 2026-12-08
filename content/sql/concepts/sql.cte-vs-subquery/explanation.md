Many queries need an **intermediate result**: a helper table you build first and then filter or join. SQL gives you four places to put it, and they differ in **where it lives and how long it lasts**.

Why care: "CTE vs subquery?" and "CTE vs temp table?" are common questions. A strong answer names the lifetime of each, not just the syntax.

The helper here is each customer's total spend; the question is who spent more than 20. All four forms return the same rows, customer 2 (45.00) and customer 1 (38.00).

```sql
-- 1. subquery: written inline, no name of its own
SELECT * FROM (
  SELECT customer_id, SUM(amount) AS total
  FROM orders GROUP BY customer_id
) AS totals
WHERE total > 20;

-- 2. CTE: the same subquery, named at the top
WITH totals AS (
  SELECT customer_id, SUM(amount) AS total
  FROM orders GROUP BY customer_id
)
SELECT * FROM totals WHERE total > 20;
```

- **Subquery.** Lives inside one statement, at the spot where it is written. Fine when small; hard to read when nested three deep, and if you need it twice you write it twice.
- **CTE** (common table expression, `WITH name AS (...)`). Also lives for **one statement**, but it has a name, sits at the top, and can be used several times in that statement. It is mainly a **readability** tool: in PostgreSQL a CTE used once is usually planned just like the same subquery, so it is not slower.
- **Temp table** (`CREATE TEMP TABLE totals AS SELECT ...`). Stores the **rows** for your **session** (your connection). Several later statements can reuse them without recomputing, and you can inspect them between steps. Only you can see it.
- **View** (`CREATE VIEW customer_totals AS SELECT ...`). Stores the **query** permanently, for **everyone**. Each read reruns it, so it is always current.

How to choose:
- Logic needed by one query → CTE (a subquery if it is tiny).
- An expensive result reused by several statements in one session → temp table.
- Logic many people or programs reuse for a long time → view.

> Subqueries and CTEs both live inside one statement; a CTE just gives the subquery a name so it reads top to bottom and can be reused within that statement. A temp table stores rows for my session, and a view stores the query for everyone until it is dropped.
