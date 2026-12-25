You **write** a query starting with `SELECT`, but the database **runs** its clauses in a different order:

**FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT**

This is called the logical order. Each step only sees what the steps before it produced.

Why care: it explains a whole family of errors and interview questions, such as "why can't WHERE use my column alias?" and "in what order does SQL execute a query?".

```sql
SELECT dept, COUNT(*) AS n     -- 5: compute columns, name n
FROM employees                 -- 1: start with all rows
WHERE salary >= 3000           -- 2: remove rows
GROUP BY dept                  -- 3: form groups
HAVING COUNT(*) >= 2           -- 4: remove groups
ORDER BY n DESC                -- 6: sort the result
LIMIT 1;                       -- 7: keep the first row
```

**Walk through it.** `FROM` hands over all seven employees. `WHERE` drops the one earning 2000. `GROUP BY` makes three department groups. `HAVING` drops the group with only one person. Only now does `SELECT` compute `dept` and `COUNT(*)`, and only now does the name `n` exist. `ORDER BY` sorts by `n`, and `LIMIT` keeps the top row: Sales, with 3.

**Why the alias fails in WHERE.** `AS n` is created in step 5. `WHERE` runs in step 2, when `n` does not exist yet, so `WHERE n >= 2` fails with "column n does not exist". Repeat the expression instead, or, for an aggregate like this one, test it in `HAVING COUNT(*) >= 2`. `ORDER BY` runs **after** `SELECT`, so `ORDER BY n` works.

The same order explains the earlier rules: `WHERE` cannot use aggregates because groups appear in step 3, and `HAVING` can because it runs after them.

**Logical, not physical.** The database's planner, the part that decides how to run a query, may do the work differently, for example by reading an index or filtering early. But the result is always **as if** it followed this order, so this is the order to reason with.

> SQL is written SELECT-first but logically runs FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. So a SELECT alias is unknown in WHERE but usable in ORDER BY.
