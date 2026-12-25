**Conditional aggregation** puts a condition inside an aggregate: `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`. It counts (or sums) only the rows that match, and you can have several of these side by side in one query.

Why care: "count orders per status in one query" and "pivot rows into columns without a PIVOT keyword" are common interview tasks. A **pivot** turns values that sit in rows, such as statuses, into column headings.

```sql
-- orders: one row per order, status is 'paid', 'failed' or 'pending'
SELECT customer_id,
  SUM(CASE WHEN status = 'paid'   THEN 1 ELSE 0 END) AS paid,
  SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed
FROM orders
GROUP BY customer_id;
-- customer_id | paid | failed
-- 101         |  2   |  1
-- 102         |  1   |  0
-- 103         |  0   |  1
```

**How it works.**

1. **Tick per row.** For every order, each `CASE` gives 1 if the row matches its condition, otherwise 0. Think of a tick box per status.
2. **Group.** `GROUP BY customer_id` gathers each customer's orders.
3. **Add the ticks.** `SUM` adds the 1s in each group, which counts the matching orders. Customer 101 has ticks 1, 1, 0 under `paid`, so 2.

Each `CASE` becomes one result column, so the statuses that were spread across rows now sit side by side as columns. The table is read only once, however many columns you add.

**Things to know.**

- You write one `CASE` per column, so you must know the values in advance. `pending` gets no column because no `CASE` asks for it.
- Keep `ELSE 0`. Without it a non-matching row gives NULL, and a customer with no paid orders shows NULL instead of 0.
- To add up money rather than count, put the amount after `THEN`: `SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END)`.
- PostgreSQL also has a shorter form: `COUNT(*) FILTER (WHERE status = 'paid')`.

> Conditional aggregation wraps a CASE inside SUM or COUNT so each row contributes only when it matches. One such expression per value, with GROUP BY, pivots row values into columns in a single pass.
