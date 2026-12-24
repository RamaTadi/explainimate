**Problem.** Show the revenue of each month and the change from the month before.

`orders`:

| order_date | amount |
|---|---|
| 2025-01-05 | 100 |
| 2025-01-20 | 200 |
| 2025-02-03 | 150 |
| 2025-02-14 | 300 |
| 2025-03-09 | 360 |
| 2025-04-02 | 400 |
| 2025-04-18 | 140 |

Expected output:

| month | revenue | change |
|---|---|---|
| 2025-01-01 | 300 | NULL |
| 2025-02-01 | 450 | 150 |
| 2025-03-01 | 360 | -90 |
| 2025-04-01 | 540 | 180 |

**Solution**

```sql
WITH monthly AS (
  SELECT DATE_TRUNC('month', order_date)::date AS month,
    SUM(amount) AS revenue
  FROM orders GROUP BY 1
)
SELECT month, revenue,
  revenue - LAG(revenue) OVER (ORDER BY month) AS change
FROM monthly
ORDER BY month;
```

**The idea.** Work in two steps.

1. **One row per month.** `DATE_TRUNC('month', ...)` turns each date into the first day of its month, `GROUP BY 1` groups by that first column, and `SUM` adds the amounts.
2. **Compare with the row before.** `LAG(revenue)` reads the revenue of the previous row in month order. January has no previous row, so it gets NULL.

`DATE_TRUNC` and `::date` are PostgreSQL style. A portable choice is to group by `EXTRACT(YEAR FROM order_date)` and `EXTRACT(MONTH FROM order_date)`.

**Trap: a month without orders.** `LAG` means the previous *row*, not the previous *month*. If March had no orders, it would have no row, and April would silently be compared with February. To avoid this, start from a list of all months and left join the revenue to it.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [dev.to](https://dev.to/gowthampotureddi/sql-interview-questions-for-data-engineering-1d1i), [dev.to](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk).

> I sum revenue per month first, then subtract LAG(revenue) ordered by month, and I check that no month is missing.
