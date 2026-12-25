**Problem.** Each row is one salary and the date it started. For every employee show the current salary and the size of the last raise. Someone without a raise must still appear.

| name | salary | from_date |
|---|---|---|
| Ana | 5500 | 2025-01-01 |
| Ben | 7000 | 2024-06-01 |
| Cara | 4800 | 2026-02-01 |
| Ana | 5000 | 2024-01-01 |
| Ben | 7300 | 2025-06-01 |
| Ana | 6200 | 2026-01-01 |

Expected output:

| name | salary | raise |
|---|---|---|
| Ana | 6200 | 700 |
| Ben | 7300 | 300 |
| Cara | 4800 | NULL |

**Solution**

```sql
WITH steps AS (
  SELECT name, salary,
    salary - LAG(salary) OVER (
      PARTITION BY name ORDER BY from_date) AS raise,
    ROW_NUMBER() OVER (
      PARTITION BY name ORDER BY from_date DESC) AS rn
  FROM salary_history
)
SELECT name, salary, raise FROM steps WHERE rn = 1
ORDER BY name;
```

**The idea.** The query puts two helper values on every row.

1. **The raise.** `LAG(salary)` reads the salary from the person's previous row, sorted from old to new. The difference is the raise.
2. **The row number.** `ROW_NUMBER` counts from new to old (`DESC`), so the current salary gets number 1.

Then the outer query keeps number 1. Cara has only one salary, so `LAG` finds no earlier row and gives NULL, which means "no value". If the salary went down, the raise would be a negative number.

**Trap: filtering before `LAG`.** If you first keep only the newest row of each person and then use `LAG`, there is no earlier row left to read, and every raise is NULL. A window function sees only the rows that are still there. So calculate on the full history first, and filter in the outer query.

> I calculate each raise with LAG over the full history, number the rows from newest to oldest, and keep number 1, so people without a raise still appear.
