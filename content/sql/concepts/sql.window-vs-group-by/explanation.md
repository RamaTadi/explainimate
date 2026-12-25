Many reports need a **row-level detail next to a group-level number**: each employee beside their department's average salary. There are two ways to build it, and "when do you use a window function instead of GROUP BY?" is a standard interview question.

**Why plain GROUP BY is not enough.** `GROUP BY dept` collapses each department into one row, so the names cannot be shown:

```sql
SELECT name, dept, salary, AVG(salary)
FROM employees
GROUP BY dept;
-- ERROR: column "employees.name" must appear in the GROUP BY clause
--        or be used in an aggregate function
```

**Route 1: GROUP BY, then join back.** First compute one row per department, then join that small result back to every employee on the department:

```sql
SELECT e.name, e.dept, e.salary, d.avg_salary
FROM employees AS e
JOIN (SELECT dept, AVG(salary) AS avg_salary
      FROM employees
      GROUP BY dept) AS d
  ON d.dept = e.dept;
```

Step one gives Sales 4000, IT 5500, HR 2000. Step two matches each employee to their department's row, so all six employees come back with their average.

**Route 2: one window function.** A window function keeps every row and puts the group's answer beside it, which is exactly the report:

```sql
SELECT name, dept, salary,
       AVG(salary) OVER (PARTITION BY dept) AS avg_salary
FROM employees;
```

Same six rows, same numbers. `PARTITION BY dept` does the grouping, and no join is needed.

**Which to choose.**

- Want **every row plus a group number** (share of total, difference from average, rank within group)? Use a **window function**. It is shorter, reads the table once in the query, and has no join condition to get wrong. In route 1, a missing or wrong `ON` would multiply or drop rows.
- Want **one row per group** (a summary report)? Use **GROUP BY**. Adding `DISTINCT` to a window query to squash duplicate rows is a sign GROUP BY was the right tool.
- The join route is still useful when the group numbers come from a **different table** or a separate summary you already have.

> GROUP BY collapses rows; a window function keeps them. For "each row next to its group's number", one window function replaces a GROUP BY subquery plus a join back. For one row per group, use GROUP BY.
