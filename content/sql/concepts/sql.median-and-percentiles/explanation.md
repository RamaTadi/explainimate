The **median** is the middle value once the values are sorted: half are below it, half above. A **percentile** generalises it: the 90th percentile is the value 90% of the way up the sorted list. The median is the 50th percentile.

Why care: averages are pulled by extreme values, medians are not. "How do you compute the median in SQL?" is a common interview question because there is no `MEDIAN()` function in standard SQL.

**By hand.** Salaries sorted: 2000, 3000, 4000, 5000, 5000, 6000. Six values have no single middle, so the median is the average of the two middle ones: (4000 + 5000) / 2 = **4500**. The average is 4166.67. If Di's 6000 became 60000, the average would jump to 13166.67 while the median stays 4500.

**In PostgreSQL.**

```sql
SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary) AS median,
       PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY salary) AS median_disc
FROM employees;
-- median | median_disc
--   4500 |        4000
```

Read it as "the 0.5 point of the salaries, in salary order". `WITHIN GROUP (ORDER BY ...)` says which order to sort in. These are **aggregates** (they collapse rows into one answer, like `AVG`), not window functions.

**CONT vs DISC.**

- **`PERCENTILE_CONT`** (continuous) **interpolates**: it finds position p × (n - 1) in the sorted list, counting from 0, and blends the two neighbours. For 0.5: position 2.5, halfway between 4000 and 5000, so 4500. For 0.9: position 4.5, halfway between 5000 and 6000, so 5500.
- **`PERCENTILE_DISC`** (discrete) returns a value that **actually exists**: the first one whose cumulative share (`CUME_DIST`) reaches p. 4000 covers 3 of 6 rows = 0.5, so it returns 4000.

Use CONT for the textbook median of numbers; use DISC when the answer must be a real data value (a date, a real price).

**Per group.** Add `GROUP BY`:

```sql
SELECT dept,
       PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary) AS median
FROM employees
GROUP BY dept;
-- HR 2000 · IT 5500 · Sales 4000
```

PostgreSQL does not allow these with `OVER` (`ERROR: OVER is not supported for ordered-set aggregate percentile_cont`); to put the median beside every row, compute it per group and join it back.

> The median is the middle sorted value, or the average of the two middles. In PostgreSQL use PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x), which interpolates; PERCENTILE_DISC returns a real value. Both work with GROUP BY.
