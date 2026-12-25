**Top-N per group** means: for each group, keep only its best N rows. For example, the two highest-paid employees in *each* department.

Why care: "top 3 salaries per department" is one of the most asked SQL interview questions, and the obvious first try is wrong.

**The trap.** `ORDER BY salary DESC LIMIT 2` sorts the whole table and keeps two rows in total. That is the top two of the company, which here are both in IT. Sales and HR vanish.

**The pattern: number, then filter.**

```sql
SELECT name, dept, salary
FROM (
  SELECT name, dept, salary,
         ROW_NUMBER() OVER (
           PARTITION BY dept
           ORDER BY salary DESC) AS rn
  FROM employees
) AS ranked
WHERE rn <= 2;
-- Eve HR 2000 · Di IT 6000 · Ben IT 5000
-- Fay Sales 5000 · Cy Sales 4000
```

1. **Number inside each group.** `PARTITION BY dept` restarts the count in every department. `ORDER BY salary DESC` gives the highest salary number 1.
2. **Keep the first N.** The outer `WHERE rn <= 2` keeps numbers 1 and 2 of every department. Ana, number 3 in Sales, is dropped. HR has only Eve, so it returns one row: a group smaller than N simply returns all its rows.

**Why the subquery?** `WHERE` runs before window functions are computed, so `WHERE ROW_NUMBER() OVER (...) <= 2` fails with `ERROR: window functions are not allowed in WHERE`. Compute the number in a subquery (or a CTE), then filter outside.

**Ties.** If two Sales people both earn 4000, `ROW_NUMBER` still gives them different numbers, so one is dropped and which one is arbitrary. Decide what you want and say it in the interview:
- add a tiebreaker, `ORDER BY salary DESC, id`, for a stable choice, or
- use `DENSE_RANK()`, which gives tied rows the same number, to keep everyone in the top two salaries.

> For top-N per group, number rows inside each group with ROW_NUMBER() OVER (PARTITION BY group ORDER BY value DESC) in a subquery, then filter rn <= N outside. LIMIT alone gives the top N overall, and ties need a tiebreaker or DENSE_RANK.
