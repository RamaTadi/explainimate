`HAVING` is a filter for **groups**. It runs after `GROUP BY` has formed the groups and computed their aggregates, and it drops whole groups that fail its condition.

Why care: "show departments with at least 2 people" or "customers who spent over 1000" filter on a count or a sum. That needs `HAVING`, and "WHERE vs HAVING" is one of the most asked fresher questions.

```sql
-- employees: Sales has 3 people, IT 2, HR 1
SELECT dept, COUNT(*) AS n
FROM employees
GROUP BY dept
HAVING COUNT(*) >= 2;
-- Sales | 3
-- IT    | 2      (HR is gone)
```

**How it works.**

1. `GROUP BY dept` puts the rows into three groups and computes each group's `COUNT(*)`: 3, 2, 1.
2. `HAVING COUNT(*) >= 2` checks that condition **once per group**. Sales and IT pass. HR fails.
3. HR's whole group is dropped, so it never becomes a result row.

**Why not WHERE?** `WHERE` runs **before** grouping and looks at one row at a time. When it runs, no groups exist yet, so there is no count to test. PostgreSQL rejects `WHERE COUNT(*) >= 2` with "aggregate functions are not allowed in WHERE".

The rule of thumb: a condition about a **single row** (`salary > 3000`) goes in `WHERE`. A condition about an **aggregate** (`COUNT(*) >= 2`, `SUM(salary) > 10000`) goes in `HAVING`. Filtering rows early with `WHERE` is also cheaper, because fewer rows reach the grouping step.

**HAVING without GROUP BY.** It is allowed. The whole table then counts as one group, so the query returns that single row or nothing. `SELECT COUNT(*) FROM employees HAVING COUNT(*) > 10;` returns no rows when the table has six.

> WHERE filters rows before grouping and cannot use aggregates; HAVING filters groups after GROUP BY, so its condition can use COUNT, SUM and other aggregates, and it drops whole groups.
