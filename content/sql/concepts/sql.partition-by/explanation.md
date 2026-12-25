`PARTITION BY` splits the rows a window function looks at into groups, called **partitions**, and the calculation **starts again in each partition**. Every row still stays in the result.

Why care: most real window questions are "per something": each employee's salary next to their department's total, each order next to that customer's average. "What does PARTITION BY do?" is a standard follow-up to "what is a window function?".

**Without it.** `SUM(salary) OVER ()` has one window, all rows, so every employee gets the company total, 25000. That answers "share of the company", not "share of my department".

**With it.**

```sql
SELECT name, dept, salary,
       SUM(salary) OVER (PARTITION BY dept) AS dept_total
FROM employees;
-- name | dept  | salary | dept_total
-- Ana  | Sales |   3000 |      12000
-- Ben  | IT    |   5000 |      11000
-- Cy   | Sales |   4000 |      12000
-- Di   | IT    |   6000 |      11000
-- Eve  | HR    |   2000 |       2000
-- Fay  | Sales |   5000 |      12000
```

**How it works.** Picture three steps:

1. **Split.** Rows with the same `dept` go into the same partition: Sales (Ana, Cy, Fay), IT (Ben, Di) and HR (Eve).
2. **Compute per partition.** `SUM(salary)` runs separately inside each partition: 12000 for Sales, 11000 for IT, 2000 for HR.
3. **Write back.** Each row gets the answer from **its own** partition. Six rows go in, six rows come out.

**PARTITION BY vs GROUP BY.** Both group rows by the same key. `GROUP BY dept` collapses each group into **one row**, so you get 3 rows and lose the names. `PARTITION BY dept` keeps all 6 rows and puts the group's answer beside each one. That is why you can do row-versus-group arithmetic in one step, for example `salary - AVG(salary) OVER (PARTITION BY dept)`: Fay earns 1000 more than her department's average.

**Details worth knowing.** You can partition by several columns, such as `PARTITION BY dept, city`. Partitioning does not sort the output; add `ORDER BY` at the end of the query if order matters. Later lessons add `ORDER BY` **inside** `OVER` for ranking and running totals, and those also restart in every partition.

> PARTITION BY splits the window into groups and restarts the window function in each one, while keeping every row. GROUP BY collapses a group into one row; PARTITION BY puts the group's result beside each row.
