**Problem.** Look at departments with at least 10 employees. Find the three with the largest **share** of employees earning more than 100,000.

The table `employees(dept, salary)` has one row per employee. In short:

| dept | employees | over 100,000 |
|---|---|---|
| Sales | 10 | 4 |
| Legal | 4 | 3 |
| Data | 10 | 6 |
| HR | 10 | 1 |
| Eng | 12 | 6 |

Expected output:

| dept | share |
|---|---|
| Data | 0.60 |
| Eng | 0.50 |
| Sales | 0.40 |

**Solution**

```sql
SELECT dept,
  AVG(CASE WHEN salary > 100000
      THEN 1.0 ELSE 0 END) AS share
FROM employees
GROUP BY dept
HAVING COUNT(*) >= 10
ORDER BY share DESC
LIMIT 3;
```

PostgreSQL prints more zeros, such as 0.6000; `ROUND(..., 2)` tidies it.

**The idea.** `CASE` turns each employee into 1 (over 100,000) or 0 (not). The average of ones and zeros is exactly the share of ones: 6 ones among 10 people give 0.60.

`HAVING` filters whole groups after they are counted. Legal has the best share, 0.75, but only 4 people, so it is removed. `WHERE` cannot do this, because it checks single rows before any group exists.

**Trap: whole-number division.** `SUM(CASE ... THEN 1 ELSE 0 END) / COUNT(*)` divides two whole numbers. In PostgreSQL the part after the point is thrown away, so 6 / 10 becomes 0 and every department ties. Use the average, or multiply by `1.0` first.

**Do not move the salary test into `WHERE`.** That would remove the lower-paid people, and the share would always be 1.

**Listed in public interview-prep sources:** Fractal; data scientist, data analyst roles. Sources: [interviewquery.com](https://www.interviewquery.com/interview-guides/fractal-analytics).

> I average a 1-or-0 flag for salaries over 100K per department, keep departments of at least ten with HAVING, sort by that share and take three.
