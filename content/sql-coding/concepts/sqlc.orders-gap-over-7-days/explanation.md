**Problem.** List each order that came more than 7 days after the **same customer's** previous order. A first order has no previous order, so skip it.

| id | customer | order_date |
|---|---|---|
| 1 | Asha | 2026-01-03 |
| 2 | Ben | 2026-01-04 |
| 3 | Asha | 2026-01-08 |
| 4 | Ben | 2026-01-11 |
| 5 | Asha | 2026-01-20 |
| 6 | Ben | 2026-01-25 |
| 7 | Cara | 2026-01-28 |

Expected output:

| id | customer | order_date | gap |
|---|---|---|---|
| 5 | Asha | 2026-01-20 | 12 |
| 6 | Ben | 2026-01-25 | 14 |

**Solution**

```sql
SELECT id, customer, order_date, gap
FROM (
  SELECT id, customer, order_date,
    order_date - LAG(order_date) OVER (
      PARTITION BY customer ORDER BY order_date) AS gap
  FROM orders
) AS t
WHERE gap > 7
ORDER BY id;
```

**The idea.** `LAG(order_date)` reads the date from the row before. `PARTITION BY customer` keeps each customer's orders in their own group, so "the row before" is always the same customer's earlier order. Subtracting the two dates gives the gap in days. The outer query is needed because `WHERE` runs before `LAG` is worked out.

First orders disappear by themselves: their gap is NULL ("no value"), and `NULL > 7` is not true. Order 4 has a gap of exactly 7, which is not *more than* 7.

In PostgreSQL, one date minus another is a whole number of days. Other databases use a function such as `DATEDIFF`.

**Trap: forgetting `PARTITION BY`.** Then each order is compared with anybody's last order. Order 6 would be compared with Asha's order 5, giving a gap of 5, and Ben's real 14-day gap would be missed.

**Listed in public interview-prep sources:** Amazon; data engineer, data analyst roles. Sources: [dev.to](https://dev.to/gowthampotureddi/amazon-data-engineering-interview-questions-prep-37nm).

> I use LAG over each customer's orders by date, subtract to get the gap in days, and filter for more than 7 in an outer query.
