**Problem.** Give each employee a label: `High` from 80000 up, `Medium` from 50000 up to 80000, `Low` below 50000. If the salary is missing, say `Unknown`.

| name | salary |
|---|---|
| Ana | 95000 |
| Ben | 42000 |
| Cara | 60000 |
| Dev | NULL |
| Eli | 75000 |

Expected output:

| name | salary | bucket |
|---|---|---|
| Ana | 95000 | High |
| Ben | 42000 | Low |
| Cara | 60000 | Medium |
| Dev | NULL | Unknown |
| Eli | 75000 | Medium |

**Solution**

```sql
SELECT name, salary,
  CASE
    WHEN salary >= 80000 THEN 'High'
    WHEN salary >= 50000 THEN 'Medium'
    WHEN salary < 50000 THEN 'Low'
    ELSE 'Unknown'
  END AS bucket
FROM employees;
```

**The idea.** `CASE` is SQL's if / else. For each row it checks the `WHEN` tests from top to bottom and stops at the **first** one that is true. So the Medium line needs no `AND salary < 80000`: everyone from 80000 up has already been labelled High. This only works when the highest limit comes first.

`ELSE` is used when no test is true.

**Trap: `ELSE 'Low'`.** Many people drop the third test and write `ELSE 'Low'`. That gives the same answer for real numbers, but Dev becomes Low too. NULL means "no value", and comparing NULL with a number is never true, so a missing salary always falls through to `ELSE`. Keep `ELSE` for the missing values.

**Ask first:** does exactly 80000 count as High or Medium? The choice between `>=` and `>` depends on it.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [geeksforgeeks.org](https://www.geeksforgeeks.org/sql/sql-interview-questions/), [internshala.com](https://internshala.com/blog/sql-coding-interview-questions/), [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/).

> I use CASE with the highest limit first, because the first true test wins, and I keep ELSE for NULL salaries.
