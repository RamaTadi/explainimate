**Problem.** For each user and month, write `VIP` if they finished **more than 20 critical tasks in every week** of that month. A week belongs to the month of its Monday. `tasks` has one row per task; counted per week:

| user | month | weekly counts |
|---|---|---|
| Ana | Feb | 25, 22, 30, 21 |
| Ben | Feb | 40, 45, 20, 38 |
| Cy | Feb | 28, 26, none, 31 |
| Ana | Mar | 30, 24, 19, 26, 22 |

Expected output: Ana is `VIP` in February. The other three rows are `regular`.

**Solution**

```sql
WITH weekly AS (
  SELECT user_name, COUNT(*) AS n,
    date_trunc('week', done_on)::date AS wk
  FROM tasks WHERE priority = 'critical'
  GROUP BY user_name, wk
), calendar AS (
  SELECT date_trunc('month', wk) AS month,
    COUNT(*) AS weeks
  FROM generate_series('2026-02-02'::timestamp,
    '2026-03-30', '7 days') AS wk
  GROUP BY month
)
SELECT w.user_name, c.month::date AS month,
  CASE WHEN MIN(w.n) > 20 AND COUNT(*) = c.weeks
    THEN 'VIP' ELSE 'regular' END AS status
FROM weekly w
JOIN calendar c
  ON c.month = date_trunc('month', w.wk)
GROUP BY w.user_name, c.month, c.weeks;
```

**The idea.** `weekly` counts critical tasks per user and week; `date_trunc('week', …)` turns a date into its Monday. `calendar` lists all Mondays and counts them per month. "Every week is above 20" is the same as "the **smallest** week is above 20", so `MIN(n) > 20` tests all weeks at once. `generate_series` is PostgreSQL; elsewhere, use a stored calendar table.

**Trap: the missing week.** Cy did nothing in one week. That week has no row, so `MIN` cannot see it and returns 26. Comparing `COUNT(*)` with the weeks in the month catches it: 3 is not 4. Ben fails differently: 20 is not *more than* 20.

**Listed in public interview-prep sources:** Deloitte; data engineer, data analyst roles. Sources: [datalemur.com](https://datalemur.com/blog/deloitte-sql-interview-questions).

> I count per user and week, then per month I check that the smallest week is above 20 and that no week is missing.
