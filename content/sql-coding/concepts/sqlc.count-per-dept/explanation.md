**Problem.** Show the headcount (number of employees) and average salary for **every** department, even one with nobody in it.

`departments`: 1 HR, 2 IT, 3 Legal

`employees`:

| id | name | dept_id | salary |
|---|---|---|---|
| 11 | Ana | 2 | 6000 |
| 12 | Ben | 1 | 4000 |
| 13 | Cara | 2 | 8000 |
| 14 | Dev | 1 | 5000 |
| 15 | Eli | 2 | 7000 |

Expected output:

| dept | headcount | avg_salary |
|---|---|---|
| HR | 2 | 4500 |
| IT | 3 | 7000 |
| Legal | 0 | NULL |

**Solution**

```sql
SELECT d.name AS dept,
  COUNT(e.id) AS headcount,
  ROUND(AVG(e.salary)) AS avg_salary
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.id, d.name
ORDER BY d.name;
```

**The idea.** Start from `departments`, because that table knows about Legal. `LEFT JOIN` keeps every department. Legal has no match, so it gets one row where the employee columns are NULL ("no value"). `COUNT(e.id)` skips NULLs, so Legal counts 0. `AVG` has no salaries to work with, so it returns NULL.

**Trap: `COUNT(*)`.** It counts rows, not employees. The row that `LEFT JOIN` made for Legal is still a row, so `COUNT(*)` would report 1 person in an empty department. Count a column from the employees table that is never NULL for a real employee, such as `e.id`.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [internshala.com](https://internshala.com/blog/sql-coding-interview-questions/).

> I start from departments, LEFT JOIN employees, and count the employee id rather than star, so an empty department shows 0.
