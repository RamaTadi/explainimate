A daily sales report should list **every** day, including days with no sales. A plain `GROUP BY` can't do that: it builds groups only from rows that exist, so empty days silently vanish. The fix is a **date spine**: a generated list of every day, used as the left side of a `LEFT JOIN`.

Why care: "show 0 for days with no sales" is a common interview task, and charts built on missing days look smooth when they shouldn't.

```sql
-- orders on 5 Jan (30.00) and 7 Jan (12.50) only
WITH days AS (
  SELECT generate_series(DATE '2026-01-05', DATE '2026-01-08',
                         INTERVAL '1 day')::date AS day
)
SELECT d.day,
       COALESCE(SUM(o.amount), 0) AS sales,
       COUNT(o.id) AS orders
FROM days AS d
LEFT JOIN orders AS o ON o.ordered_on = d.day
GROUP BY d.day
ORDER BY d.day;
-- 2026-01-05 | 30.00 | 1
-- 2026-01-06 |     0 | 0
-- 2026-01-07 | 12.50 | 1
-- 2026-01-08 |     0 | 0
```

**How it works.**

1. **Build the calendar.** `generate_series` is a PostgreSQL function that returns one row per value from a start to an end in fixed steps, here one row per day. The CTE names this list `days`.
2. **Calendar on the left.** `LEFT JOIN` keeps every row of the left table. Days with orders get their orders; 6 and 8 January get one row whose order columns are NULL.
3. **Turn NULL into 0.** `SUM` of only NULLs is NULL, so `COALESCE(..., 0)` (which returns the first value that is not NULL) shows 0.

**Two traps.**
- `COUNT(*)` counts rows, and an empty day still has its one joined row, so it shows 1. `COUNT(o.id)` skips NULLs and shows 0.
- A filter on orders, such as `status = 'paid'`, belongs in the `ON` clause. In `WHERE` it removes the NULL rows and the empty days disappear again.

**Check it.** The result should have exactly one row per day in the range: 4 days, 4 rows.

The same idea fills any missing combination: put the complete list (all days, all products, all regions) on the left and LEFT JOIN the facts to it.

> GROUP BY cannot create rows for days with no data. Generate a date spine, LEFT JOIN the facts to it, and use COALESCE(SUM(...), 0) and COUNT(column) so empty days show zero.
