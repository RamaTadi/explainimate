`ROW_NUMBER()` is a window function that gives each row a number, **1, 2, 3, ...**, in the order you choose. With `PARTITION BY` the counting **starts again at 1 in every partition**.

Why care: numbering rows is the building block for "the latest order of each customer", "the top 3 per department" and "keep one copy of each duplicate". "What does ROW_NUMBER do?" is a common interview question.

**Example.** Number the employees inside each department, highest salary first:

```sql
SELECT name, dept, salary,
       ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) AS rn
FROM employees
ORDER BY dept, rn;
-- name | dept  | salary | rn
-- Eve  | HR    |   2000 |  1
-- Di   | IT    |   6000 |  1
-- Ben  | IT    |   5000 |  2
-- Fay  | Sales |   5000 |  1
-- Cy   | Sales |   4000 |  2
-- Ana  | Sales |   3000 |  3
```

**How it works.**

1. **Split.** `PARTITION BY dept` puts each department's rows in its own partition.
2. **Sort.** `ORDER BY salary DESC` *inside* `OVER` lines up each partition. This order decides who gets number 1.
3. **Count.** The rows are numbered 1, 2, 3 down each partition, and the count restarts at 1 for the next one.

The `ORDER BY` inside `OVER` only decides the numbering. The `ORDER BY` at the end of the query only sorts what you see. They are independent, so write both when you need both.

**Ties get different numbers.** `ROW_NUMBER` never repeats a number. Number the whole company by salary and Ben and Fay both earn 5000: one gets 2, the other 3, and which one is **arbitrary**; it can change between runs. When the choice matters, add a tiebreaker column so the order is fully decided: `ORDER BY salary DESC, id`. (If ties should share a number, use `RANK` or `DENSE_RANK`, the next lesson.)

**Filtering on it.** Window functions run after `WHERE`, so `WHERE ROW_NUMBER() OVER (...) = 1` fails with `ERROR: window functions are not allowed in WHERE`. Compute the number in a subquery, then filter outside: `SELECT * FROM (...) AS ranked WHERE rn = 1` keeps the top earner of each department.

> ROW_NUMBER numbers rows 1, 2, 3 in the ORDER BY given inside OVER, restarting in each partition. Numbers are always unique, so ties are broken arbitrarily unless you add a tiebreaker; filter on it from an outer query.
