A **semi-join** keeps the rows of one table that have **at least one** match in another table. An **anti-join** keeps the rows that have **no** match. Neither is a keyword: they are names for two patterns you write with `EXISTS`, `NOT EXISTS` or a `LEFT JOIN`.

Why care: "find customers who never ordered" or "products never sold" are everyday questions, and among the most common SQL interview tasks.

**Semi-join: customers with an order.**

```sql
SELECT c.name
FROM customers AS c
WHERE EXISTS (SELECT 1
              FROM orders AS o
              WHERE o.customer_id = c.id);
-- Asha, Ben, Chen
```

Each customer appears **once**, even Asha with two orders. Only the left table's columns come back. That is what makes it a semi-join rather than a normal join, which would list Asha twice.

**Anti-join: customers with no order.** Two common ways:

```sql
-- 1. NOT EXISTS
SELECT c.name
FROM customers AS c
WHERE NOT EXISTS (SELECT 1
                  FROM orders AS o
                  WHERE o.customer_id = c.id);

-- 2. LEFT JOIN, then keep the unmatched
SELECT c.name
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id
WHERE o.id IS NULL;
-- both: Dana
```

**How the LEFT JOIN version works.**

1. `LEFT JOIN` keeps every customer. Customers with orders get one row per order. Dana has none, so she gets one row whose order columns are all NULL.
2. `WHERE o.id IS NULL` keeps only those "no partner" rows. Every real order has an id, so a NULL id can only mean "no match".
3. Only Dana is left.

Test a column that is never NULL in a real order, like its id. If you tested a column that may be NULL in real orders, you could keep wrong rows.

Avoid `NOT IN (subquery)` for anti-joins: one NULL in the subquery's list makes it return no rows at all.

> A semi-join returns left rows that have at least one match, each once (EXISTS); an anti-join returns left rows with no match (NOT EXISTS, or LEFT JOIN ... WHERE right.id IS NULL).
