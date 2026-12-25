**Problem.** Count the **paid** orders of every customer, including customers with none.

`customers`: 1 Ana, 2 Ben, 3 Cara.

`orders`:

| id | customer_id | status |
|---|---|---|
| 11 | 1 | paid |
| 12 | 1 | paid |
| 13 | 1 | refunded |
| 14 | 2 | refunded |

Expected output:

| name | paid_orders |
|---|---|
| Ana | 2 |
| Ben | 0 |
| Cara | 0 |

A colleague used a `LEFT JOIN` with `WHERE o.status = 'paid'` and got only Ana. Why?

**Solution**

```sql
SELECT c.name, COUNT(o.id) AS paid_orders
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id
  AND o.status = 'paid'
GROUP BY c.id, c.name
ORDER BY c.name;
```

**The idea.** `ON` is checked **while** matching: a customer without a matching order is still kept, with NULL (no value) in the order columns. `WHERE` is checked **after** the join and removes rows. Cara's NULL status is not equal to `'paid'`, so the row is thrown away. The `LEFT JOIN` then behaves like an inner join.

Moving the test into `ON` changes the question to "which paid orders does this customer have?". Nobody is removed.

`COUNT(o.id)` skips NULLs, so Ben and Cara get 0. `COUNT(*)` would count their one empty row and say 1.

**Trap: the half fix.** `WHERE o.status = 'paid' OR o.status IS NULL` brings back Cara, but **not Ben**. Ben has a refunded order, so the join did find a match and there is no NULL row to save. The report looks better and is still wrong.

**Rule.** Conditions on the right (optional) table go in `ON`. Conditions on the left table, such as "only customers from one city", go in `WHERE`.

> A WHERE filter on the right table removes the NULL rows a LEFT JOIN keeps, so I put that condition in ON and count a right-table column.
