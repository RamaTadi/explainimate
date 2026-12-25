`IN` and `EXISTS` both find rows that have a match in another table, but they ask different questions. `IN` asks "is my value in this **list**?" `EXISTS` asks "is there **at least one** matching row?"

Why care: they look interchangeable, but `NOT IN` silently returns nothing when the list contains a NULL. That bug is a favourite interview question.

**IN builds a list.**

```sql
SELECT name
FROM customers
WHERE id IN (SELECT customer_id
             FROM orders);
-- Asha, Ben, Chen
```

The subquery runs and produces the list 1, 3, 1, 2. Each customer's `id` is checked against it. Dana (id 4) is not in the list.

**EXISTS asks "any row?"**

```sql
SELECT c.name
FROM customers AS c
WHERE EXISTS (SELECT 1
              FROM orders AS o
              WHERE o.customer_id = c.id);
-- Asha, Ben, Chen
```

This subquery is correlated: it uses `c.id`, the current customer's id. For Asha it finds order 101 and can **stop**: one row is enough. What it selects (`1`) does not matter; only whether a row exists. For finding matches, both queries give the same rows, and PostgreSQL often runs them the same way.

**The NULL trap.** Add a guest order with `customer_id` NULL, then ask for customers with no orders:

```sql
SELECT name
FROM customers
WHERE id NOT IN (SELECT customer_id
                 FROM orders);
-- (0 rows)
```

For Dana this means `4 <> 1 AND 4 <> 3 AND 4 <> 1 AND 4 <> 2 AND 4 <> NULL`. A comparison with NULL is UNKNOWN, so the whole condition is UNKNOWN. `WHERE` keeps only TRUE rows, so Dana is dropped, and the result is empty.

`NOT EXISTS` has no such trap. EXISTS only ever answers TRUE or FALSE. The NULL order never matches Dana's id, so no row is found, `NOT EXISTS` is TRUE, and Dana comes back.

**Rule of thumb.** Either works for "has a match". For "has **no** match", use `NOT EXISTS`, unless the list column can never be NULL.

> IN checks a value against a list; EXISTS checks whether any matching row exists and stops at the first. They match for positive tests, but NOT IN returns nothing if the list holds a NULL, so use NOT EXISTS.
