`INTERSECT` and `EXCEPT` combine two query results like `UNION` does, but they keep different rows. `INTERSECT` keeps rows that appear in **both** results. `A EXCEPT B` keeps rows of A that do **not** appear in B.

Why care: "rows in A that are not in B" is a very common question, for example "customers in Pune who never placed a big order". Interviewers also like asking how `EXCEPT` differs from swapping its two sides.

Take the same two queries as in the UNION lesson:

```sql
SELECT id
FROM customers
WHERE city = 'Pune'          -- A: 1, 3
INTERSECT
SELECT customer_id
FROM orders
WHERE amount > 20;           -- B: 1, 2
-- 1
```

Picture the two results as overlapping circles:

- **`A INTERSECT B`** is the overlap: customer 1 is in both, so the result is 1.
- **`A EXCEPT B`** is the part of A outside B: customer 3 is in Pune but has no order over 20, so the result is 3.
- **`B EXCEPT A`** is the part of B outside A: 2.

So **order matters for EXCEPT**. `A EXCEPT B` and `B EXCEPT A` answer different questions. `INTERSECT`, like `UNION`, gives the same rows whichever side comes first.

**Shared rules with UNION.**

- Rows are compared **whole**: every column must be equal for two rows to count as the same.
- Duplicate rows are removed from the result.
- Both queries need the same number of columns, with compatible types, matched by position.

**Not a join.** A join glues columns from two tables side by side. `INTERSECT` and `EXCEPT` never add columns: they only decide which rows of the same shape survive. "Rows in A but not in B" can also be written as an anti-join with `NOT EXISTS`; `EXCEPT` is shorter when you compare whole rows.

> INTERSECT returns the rows found in both query results; A EXCEPT B returns the rows of A not found in B, so its order matters. Both compare whole rows, remove duplicates, and need matching columns, like UNION.
