**Problem.** List the employees who earn more than their direct manager, with both salaries.

| id | name | salary | manager_id |
|---|---|---|---|
| 1 | Ana | 9000 | NULL |
| 2 | Ben | 6000 | 1 |
| 3 | Cara | 9500 | 1 |
| 4 | Dev | 6500 | 2 |
| 5 | Eli | 6000 | 2 |

Expected output:

| name | salary | manager_salary |
|---|---|---|
| Cara | 9500 | 9000 |
| Dev | 6500 | 6000 |

**Solution**

```sql
SELECT e.name, e.salary, m.salary AS manager_salary
FROM employee e
JOIN employee m ON e.manager_id = m.id
WHERE e.salary > m.salary
ORDER BY e.name;
```

**The idea.** The two salaries we compare are in different rows of one table. A **self join** (joining a table to itself) brings them into one row: `e` is the employee and `m` is that employee's manager. Then `WHERE` compares them.

A plain `JOIN` is enough here. Ana has no manager, so there is nothing to compare, and dropping Ana is correct. Eli earns the same as Ben, and `>` does not include ties.

**Trap: turning the join around.** With `ON e.id = m.manager_id`, `e` becomes the manager and `m` the employee. The query runs without an error but returns Ana, a manager who earns more than Ben. Read the condition aloud: "the employee's manager_id is the manager's id".

**Listed in public interview-prep sources:** Capgemini, Deloitte; data engineer, data analyst roles. Sources: [datalemur.com](https://datalemur.com/blog/capgemini-sql-interview-questions), [datalemur.com](https://datalemur.com/blog/deloitte-sql-interview-questions), [medium.com](https://medium.com/@sanjumani619/sql-interview-questions-for-data-engineers-7dcb715da491).

> I self join the table so each employee sits next to their manager, then keep the rows where the employee's salary is higher.
