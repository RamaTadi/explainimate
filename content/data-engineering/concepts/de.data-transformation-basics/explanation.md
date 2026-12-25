Most of the "T" in ETL or ELT is four simple moves: **filter**, **join**, **enrich** and **aggregate**.

Why care: "What transformations do you typically apply?" is a standard fresher question. Name these four and show them on one example.

**The example.** An `orders` table (id, customer_id, amount, status) and a `customers` table (id, city). Goal: paid orders and revenue per city.

1. **Filter**: keep only the rows you need. `WHERE status = 'paid'` drops the cancelled order. 4 rows become 3.
2. **Join**: add columns from another table by matching a shared key. Joining `customers` on `customer_id` gives every order its `city`.
3. **Enrich**: add a new column computed from what is there, such as a label, a converted currency or a date taken from a timestamp. Here: `size` is `'large'` when the amount is at least 50.
4. **Aggregate**: group rows and summarise each group. `GROUP BY city` with `COUNT(*)` and `SUM(amount)` turns 3 orders into 2 city rows.

In SQL, each step can be a named part of one query (`WITH` gives a name to an intermediate result):

```sql
WITH paid AS (SELECT * FROM orders WHERE status = 'paid'),        -- filter
     joined AS (SELECT p.*, c.city FROM paid p
                JOIN customers c ON c.id = p.customer_id),        -- join
     enriched AS (SELECT *, CASE WHEN amount >= 50 THEN 'large'
                  ELSE 'small' END AS size FROM joined)           -- enrich
SELECT city, COUNT(*) AS orders, SUM(amount) AS revenue,
       SUM(CASE WHEN size = 'large' THEN 1 ELSE 0 END) AS large_orders
FROM enriched GROUP BY city;                                       -- aggregate
-- Delhi | 1 | 60 | 1
-- Pune  | 2 | 50 | 0
```

**Order matters.**

- **Filter early.** Fewer rows flow into the join, which is usually the most expensive step.
- **Aggregate last.** After grouping, single orders are gone.

**Judgment for interviews:** check row counts after each step. A filter should shrink the table, and a join should not grow it unless you expect several matches. Rows multiplying after a join usually means the key was not unique.

> The common transforms are filter (keep needed rows), join (add columns from another table by key), enrich (add derived columns) and aggregate (group and summarise). Filter early to move less data, aggregate last because grouping removes row detail, and check row counts after each step.
