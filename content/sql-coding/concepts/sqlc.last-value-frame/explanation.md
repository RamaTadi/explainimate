**Problem.** `prices` has one price per trading day. For each month, return the first price (**open**), the last price (**close**) and the **return**, which is the percentage change from open to close.

| day | price |
|---|---|
| 2026-01-05 | 100 |
| 2026-01-15 | 90 |
| 2026-01-30 | 110 |
| 2026-02-02 | 120 |
| 2026-02-13 | 130 |
| 2026-02-27 | 90 |

Expected output:

| month | open | close | return_pct |
|---|---|---|---|
| 2026-01-01 | 100 | 110 | 10.0 |
| 2026-02-01 | 120 | 90 | -25.0 |

**Solution**

```sql
SELECT month, open, close,
  ROUND(100.0 * (close - open) / open, 1) AS return_pct
FROM (
  SELECT DISTINCT DATE_TRUNC('month', day)::date AS month,
    FIRST_VALUE(price) OVER w AS open,
    LAST_VALUE(price) OVER w AS close
  FROM prices
  WINDOW w AS (
    PARTITION BY DATE_TRUNC('month', day) ORDER BY day
    ROWS BETWEEN UNBOUNDED PRECEDING
             AND UNBOUNDED FOLLOWING)
) AS m
ORDER BY month;
```

**The idea.** `DATE_TRUNC('month', day)` gives the first day of the month, so all days of one month share a window. `FIRST_VALUE` reads the first price in it and `LAST_VALUE` the last one. Every row of a month then has the same open and close, and `DISTINCT` reduces them to one row. `MIN` and `MAX` would be wrong: they give the lowest and highest price, not the first and last.

`DATE_TRUNC` and `::date` are PostgreSQL; elsewhere, use the year and month as two columns.

**Trap: the default frame.** The *frame* is the part of the window a function can see. With `ORDER BY` and no frame, it ends at the **current row**. So `LAST_VALUE` returns each day's own price: 100, 90, 110. `DISTINCT` then no longer merges the rows, and January appears three times. The `ROWS BETWEEN ...` lines extend the frame to the end of the month.

> I use FIRST_VALUE and LAST_VALUE per month with a frame over the whole month, because the default frame stops at the current row, then compute close minus open over open.
