**Problem.** List the employees who earn more than the average salary of their own department.

| name | dept | salary |
|---|---|---|
| Ana | IT | 8000 |
| Ben | IT | 6000 |
| Cara | IT | 7000 |
| Dev | Sales | 5000 |
| Eli | Sales | 3000 |
| Fay | HR | 9000 |

Expected output:

| name | dept | salary |
|---|---|---|
| Ana | IT | 8000 |
| Dev | Sales | 5000 |

**Solution**

```sql
SELECT e.name, e.dept, e.salary
FROM employees e
WHERE e.salary > (
  SELECT AVG(x.salary)
  FROM employees x
  WHERE x.dept = e.dept
)
ORDER BY e.name;
```

**The idea.** The inner query is a **correlated subquery**: it uses a value from the outer row, `e.dept`. For Ana it averages the IT salaries, 7000. For Dev it averages the Sales salaries, 4000. Each person is compared with the number for their own department.

Cara earns exactly the IT average, and `>` means strictly more, so Cara is not in the result.

**Trap: forgetting `WHERE x.dept = e.dept`.** The query still runs, but the inner query now averages the whole company (about 6333). It returns Ana, Cara and Fay, which is wrong.

> For each employee I compare the salary with the average of their own department, using a correlated subquery, or AVG as a window function partitioned by department.
