**Problem.** The **median** is the middle value of a sorted list. With an even number of values, it is the average of the two middle ones. Find the median salary per company without a built-in function for it.

| company | name | salary |
|---|---|---|
| Acme | Ana | 6000 |
| Bolt | Ben | 4000 |
| Acme | Cara | 20000 |
| Acme | Dev | 3000 |
| Bolt | Eli | 9000 |
| Acme | Fay | 5000 |
| Bolt | Gil | 4000 |

Expected output:

| company | median |
|---|---|
| Acme | 5500 |
| Bolt | 4000 |

**Solution**

```sql
SELECT company, ROUND(AVG(salary)) AS median
FROM (SELECT company, salary,
    ROW_NUMBER() OVER (
      PARTITION BY company ORDER BY salary) AS rn,
    COUNT(*) OVER (PARTITION BY company) AS cnt
  FROM employees) AS numbered
WHERE rn IN ((cnt + 1) / 2, (cnt + 2) / 2)
GROUP BY company
ORDER BY company;
```

**The idea.** `ROW_NUMBER` numbers the salaries 1, 2, 3 and so on inside each company, and `cnt` is the number of salaries there. Dividing whole numbers in PostgreSQL drops the fraction, so the two formulas give the middle positions:

- Acme has 4: positions 2 and 3, so (5000 + 6000) / 2 = 5500.
- Bolt has 3: both formulas give 2, so the median is 4000.

`AVG` works for one middle row or two. In MySQL, write `DIV` instead of `/` to drop the fraction.

**Trap: using `RANK` instead of `ROW_NUMBER`.** Two people at Bolt earn 4000. `RANK` gives them 1 and 1, then jumps to 3. No row has position 2, so Bolt disappears from the result.

**Listed in public interview-prep sources:** data engineer, data analyst roles. Sources: [interviewbit.com](https://www.interviewbit.com/sql-query-interview-questions/), [blog.newtum.com](https://blog.newtum.com/sql-interview-questions-blog).

> I number the salaries inside each company, keep the one or two middle positions using the count, and average them.
