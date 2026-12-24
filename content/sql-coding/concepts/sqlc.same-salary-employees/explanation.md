**Problem.** List every employee whose salary is also earned by at least one other employee. Each person appears once.

| id | name | salary |
|---|---|---|
| 1 | Ana | 5000 |
| 2 | Ben | 7000 |
| 3 | Cara | 5000 |
| 4 | Dev | 6000 |
| 5 | Eli | 7000 |
| 6 | Fay | 5000 |

Expected output:

| name | salary |
|---|---|
| Ana | 5000 |
| Cara | 5000 |
| Fay | 5000 |
| Ben | 7000 |
| Eli | 7000 |

**Solution**

```sql
SELECT name, salary
FROM (
  SELECT name, salary,
    COUNT(*) OVER (PARTITION BY salary) AS same_pay
  FROM employees
) AS counted
WHERE same_pay > 1
ORDER BY salary, name;
```

**The idea.** `COUNT(*) OVER (PARTITION BY salary)` is a **window function**: it calculates over a group of rows but keeps every row. Here it writes beside each person how many people earn that salary, including the person. A count of 1 means nobody else earns it, so the outer query keeps counts above 1.

A plain `GROUP BY salary` with `HAVING COUNT(*) > 1` finds the shared *salaries*, 5000 and 7000, but it loses the names. You would have to look the names up again.

**Trap: the self-join repeats people.**

```sql
SELECT a.name, a.salary
FROM employees a
JOIN employees b
  ON a.salary = b.salary
 AND a.id <> b.id;
```

This returns one row for each *partner*. Three people earn 5000, so each of them has two partners and appears twice: 8 rows instead of 5. Use `SELECT DISTINCT a.id, a.name, a.salary` to fix it. Keep the id, because two different people can have the same name and the same salary.

> I count the rows per salary with COUNT(*) OVER (PARTITION BY salary) and keep the employees whose count is above 1, so nobody is repeated.
