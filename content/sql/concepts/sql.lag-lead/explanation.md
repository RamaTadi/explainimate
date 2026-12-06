`LAG` and `LEAD` are window functions that let a row **read a value from a neighbouring row**. `LAG(col)` returns `col` from the **previous** row, `LEAD(col)` from the **next** row. "Previous" and "next" follow the `ORDER BY` inside `OVER`.

Why care: "compare each row with the previous one" is behind day-over-day change, time between orders and spotting jumps. Without window functions it needs an awkward self-join. "Compare each row with the previous one" is a standard interview task.

**Example.** Compare each order's amount with the order before it:

```sql
SELECT id, ordered_on, amount,
       LAG(amount)  OVER (ORDER BY ordered_on) AS prev,
       amount - LAG(amount) OVER (ORDER BY ordered_on) AS change,
       LEAD(amount) OVER (ORDER BY ordered_on) AS next
FROM orders;
-- id  | ordered_on | amount | prev  | change | next
-- 101 | 2026-01-05 |  30.00 |  NULL |   NULL | 12.50
-- 102 | 2026-01-07 |  12.50 | 30.00 | -17.50 |  8.00
-- 103 | 2026-02-11 |   8.00 | 12.50 |  -4.50 | 45.00
-- 104 | 2026-02-14 |  45.00 |  8.00 |  37.00 |  NULL
```

**How it works.** The rows are lined up by `ordered_on`. Each row reaches **one row up** for `LAG` and **one row down** for `LEAD`, and copies that row's value beside its own. Then ordinary arithmetic does the comparison: `amount - LAG(amount)` is the change since the previous order.

**The edges are NULL.** The first row has no previous row, so its `LAG` is NULL, and so is any arithmetic with it. The last row's `LEAD` is NULL. You can give a default instead: `LAG(amount, 1, 0)` means "one row back, and 0 if there is none". The middle number is how far to reach: `LAG(amount, 7)` reads seven rows back.

**Per group with PARTITION BY.** Days since the same customer's previous order:

```sql
SELECT id, customer_id, ordered_on,
       ordered_on - LAG(ordered_on) OVER (
           PARTITION BY customer_id ORDER BY ordered_on
       ) AS days_since
FROM orders;
```

Customer 1's second order (103) gets 37 days. Every customer's first order gets NULL: `LAG` never reaches across into another partition.

**Always give an `ORDER BY` inside `OVER`.** Without it, "previous" has no defined meaning and the answer can change between runs.

> LAG reads a column from the previous row and LEAD from the next, in the OVER order, so a row can be compared with its neighbour. Edges give NULL unless you pass a default, and PARTITION BY keeps the reach inside each group.
