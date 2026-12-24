**Problem.** For each month and department, say whether the department's average pay was `higher` than, `lower` than, or the `same` as the company average of that month.

| month | dept | name | pay |
|---|---|---|---|
| 2026-01 | HR | Cara | 4000 |
| 2026-01 | IT | Ana | 9000 |
| 2026-01 | IT | Ben | 5000 |
| 2026-02 | HR | Cara | 6000 |
| 2026-02 | IT | Ana | 7000 |
| 2026-02 | IT | Ben | 5000 |

Expected output:

| month | dept | vs_company |
|---|---|---|
| 2026-01 | HR | lower |
| 2026-01 | IT | higher |
| 2026-02 | HR | same |
| 2026-02 | IT | same |

**Solution**

```sql
SELECT DISTINCT month, dept,
  CASE WHEN dept_avg > company_avg THEN 'higher'
       WHEN dept_avg < company_avg THEN 'lower'
       ELSE 'same' END AS vs_company
FROM (SELECT month, dept,
    AVG(pay) OVER (PARTITION BY month, dept) AS dept_avg,
    AVG(pay) OVER (PARTITION BY month) AS company_avg
  FROM salaries) AS averages
ORDER BY month, dept;
```

**The idea.** `AVG(...) OVER (PARTITION BY ...)` is a window function: it computes an average for a group but keeps every row. One window covers the month, the other the month and department. Both averages then stand on the same row, and `CASE` compares them. `DISTINCT` removes the repeated rows of a department.

**Trap: averaging the averages.** In January the department averages are 4000 and 7000. Their average is 5500, but the real company average is (4000 + 9000 + 5000) / 3 = **6000**. IT has two people and HR has one, so the departments must not count equally. Always average the original pay rows.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions).

> I compute both averages with window functions, one per month and one per month and department, compare them with CASE, and never average the department averages.
