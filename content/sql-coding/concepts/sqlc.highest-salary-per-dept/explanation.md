**Problem.** For each department, return the highest salary *and* who earns it. People who tie for the top should all appear.

| name | dept | salary |
|---|---|---|
| Ana | Sales | 4000 |
| Ben | IT | 9000 |
| Cara | Sales | 6000 |
| Dev | IT | 7000 |
| Eli | HR | 5000 |
| Fay | Sales | 6000 |

Expected output:

| dept | name | salary |
|---|---|---|
| HR | Eli | 5000 |
| IT | Ben | 9000 |
| Sales | Cara | 6000 |
| Sales | Fay | 6000 |

**Solution**

```sql
SELECT e.dept, e.name, e.salary
FROM employees e
JOIN (
  SELECT dept, MAX(salary) AS top_salary
  FROM employees
  GROUP BY dept
) m ON e.dept = m.dept AND e.salary = m.top_salary
ORDER BY e.dept, e.name;
```

**The idea.** Work in two passes. The inner query makes one row per department with its highest salary; call that small table `m`. Then join the employees back to `m` and keep the people whose department *and* salary both match.

**Traps**

- `SELECT dept, name, MAX(salary) ... GROUP BY dept` fails. A group has many names, and the database will not guess which one you mean.
- Joining on salary alone is wrong: someone earning 5000 in Sales would match HR's maximum.

**Another way.** `DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)` numbers the salaries inside each department; keep rank 1. It reads the table once and extends easily to the top 3.

**Listed in public interview-prep sources:** Cognizant, Infosys, LTIMindtree (roles: data engineer, data scientist, data analyst). Sources: [Newtum](https://blog.newtum.com/sql-interview-questions-blog), [Medium](https://medium.com/towards-data-engineering/most-asked-complex-sql-queries-in-data-engineering-interviews-9fde381d23f8), [Aced](https://www.aced.io/blog/top-sql-data-science-interview-questions), [Hirist](https://www.hirist.com/blog/top-50-sql-interview-questions-and-answers/), [Interview Query](https://www.interviewquery.com/interview-guides/cognizant-technology-solutions-data-analyst), [Interview Query 2](https://www.interviewquery.com/prep-guides/LTIMindtree-data-engineer).

> I get each department's MAX(salary) with GROUP BY, then join back to employees on department and salary, which also keeps ties.
