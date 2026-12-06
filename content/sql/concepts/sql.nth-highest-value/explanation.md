"Find the second-highest salary" is one of the most asked SQL interview questions. The catch is that it means the second **different** salary, so duplicates must not count twice.

The data: salaries 6000 (Di), 5000 (Ben), 5000 (Fay), 4000, 3000, 2000. The highest is 6000 and the second highest is **5000**; the third highest is 4000, not the second 5000.

**Way 1: DENSE_RANK (works for any N).** `DENSE_RANK` gives tied values the same number with no gaps, so the Nth different value is exactly `dr = N`:

```sql
SELECT DISTINCT salary
FROM (SELECT salary,
             DENSE_RANK() OVER (ORDER BY salary DESC) AS dr
      FROM employees) AS ranked
WHERE dr = 2;
-- 5000
```

`DISTINCT` (keep one copy of each value) is there because Ben and Fay both have rank 2. Add `PARTITION BY dept` and the same query answers "second highest per department".

**Way 2: MAX below the MAX (second highest only).** The highest salary is `MAX(salary)`; the second highest is the largest salary *below* it:

```sql
SELECT MAX(salary)
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
-- 5000
```

The inner query runs first and returns 6000; the outer query takes the max of what is left. It is short and needs no window functions, but each extra N needs another level of nesting.

**Way 3: sort, skip, take.** Sort the different salaries from high to low, skip N-1 of them with `OFFSET`, keep one with `LIMIT`:

```sql
SELECT DISTINCT salary
FROM employees
ORDER BY salary DESC
LIMIT 1 OFFSET 1;
-- 5000
```

**The trap: forgetting duplicates.** Without `DISTINCT`, `OFFSET` skips *rows*, not values. For the third highest, `ORDER BY salary DESC LIMIT 1 OFFSET 2` lands on Fay's 5000, a tied second salary, instead of 4000. Filtering on `ROW_NUMBER() = 3` makes the same mistake, and `RANK() = 3` returns no row at all.

**When there is no such value.** Ways 1 and 3 return **no rows**; way 2 returns **one row holding NULL** (an aggregate always returns a row). Say which one the question wants.

> The Nth highest is the Nth distinct value. Filter DENSE_RANK = N (any N, works per group), use MAX below the MAX for the second, or DISTINCT with ORDER BY DESC LIMIT 1 OFFSET N-1. Without DISTINCT, duplicates give a wrong answer.
