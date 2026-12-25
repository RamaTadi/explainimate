**Problem.** Count the people hired in each month from January to April 2026. A month without hires must show 0.

| id | name | hired_on |
|---|---|---|
| 1 | Ana | 2026-01-05 |
| 2 | Ben | 2026-01-19 |
| 3 | Cara | 2026-03-02 |
| 4 | Dev | 2025-01-13 |
| 5 | Eli | 2026-03-23 |
| 6 | Fay | 2026-04-06 |

Expected output:

| month | hires |
|---|---|
| 2026-01-01 | 2 |
| 2026-02-01 | 0 |
| 2026-03-01 | 2 |
| 2026-04-01 | 1 |

**Solution**

```sql
WITH months AS (
  SELECT generate_series(DATE '2026-01-01', DATE '2026-04-01',
    INTERVAL '1 month')::date AS month
)
SELECT m.month, COUNT(e.id) AS hires
FROM months m
LEFT JOIN employees e
  ON DATE_TRUNC('month', e.hired_on) = m.month
GROUP BY m.month ORDER BY m.month;
```

**The idea.** `GROUP BY` cannot show February, because no row has a February date. So first build a list of all the months. `LEFT JOIN` then keeps every month, even one without a match.

`DATE_TRUNC('month', ...)` cuts a date back to the first day of its month, so 19 January becomes 1 January and matches the list. February gets one row with NULL ("no value") as employee id. `COUNT(e.id)` skips NULL and gives 0, while `COUNT(*)` would give 1.

`generate_series`, `DATE_TRUNC` and `::date` are PostgreSQL style. In other databases, use a calendar table or a recursive CTE for the months, and join on `hired_on >= month` and `hired_on <` the next month.

**Trap: comparing only the month number.** `EXTRACT(MONTH FROM ...)` returns 1 for January 2026 **and** for January 2025. Joining on it would count Dev, and January would show 3. Always compare the year too.

> I build one row per month, left join the hires on month and year, and count the employee id, so an empty month shows 0.
