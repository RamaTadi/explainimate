`LATERAL` lets a subquery in `FROM` use columns from the tables listed **before** it. The subquery then runs **once per outer row**, and the rows it returns are joined next to that row.

Why care: questions like "each customer's 2 biggest orders" or "each user's latest login" need a small query per row. `LATERAL` is the direct way to write them, and it comes up in interviews as "top N per group".

Say Asha now has three orders (30.00, 20.00 and 8.00):

```sql
SELECT c.name, t.id, t.amount
FROM customers AS c
JOIN LATERAL (
  SELECT o.id, o.amount
  FROM orders AS o
  WHERE o.customer_id = c.id
  ORDER BY o.amount DESC
  LIMIT 2
) AS t ON TRUE;
-- Asha | 101 | 30.00
-- Asha | 105 | 20.00
-- Ben  | 104 | 45.00
-- Chen | 102 | 12.50
```

**Why the word is needed.** Normally each item in `FROM` is computed on its own and cannot see the others. Without `LATERAL`, PostgreSQL rejects `c.id` with "invalid reference to FROM-clause entry for table "c"", and its hint says to add `LATERAL`.

**How it works.** It is a correlated subquery (one that uses the outer row's values) placed in `FROM`:

1. Take Asha's row. Run the subquery with `c.id = 1`: her orders sorted biggest first, `LIMIT 2` keeps 101 and 105.
2. Join those two rows next to Asha.
3. Repeat for Ben and Chen: one order each.
4. Dana has no orders, so her subquery returns nothing.

`ON TRUE` is the join condition: always true, because the matching already happened inside the subquery.

**Empty results.** `JOIN LATERAL` is an inner join, so Dana, with no rows from the subquery, disappears. Use `LEFT JOIN LATERAL ... ON TRUE` to keep her once, with NULLs.

**Why not a subquery in SELECT?** That kind must return a single value. A LATERAL subquery can return several rows and several columns per outer row.

> LATERAL lets a subquery in FROM refer to earlier tables, so it runs once per outer row and its rows are joined to that row. It is the clean way to do per-row work such as top N per group.
