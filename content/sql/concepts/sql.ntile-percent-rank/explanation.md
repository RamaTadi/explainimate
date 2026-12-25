Three window functions answer "where does this row stand among the others?". **`NTILE(n)`** splits the sorted rows into n buckets, **`PERCENT_RANK`** and **`CUME_DIST`** give each row a position between 0 and 1.

Why care: "split customers into quartiles", "top 10% of spenders" and "what percentile is this salary?" come up in analyst and data interviews.

```sql
SELECT name, salary,
       NTILE(4)       OVER (ORDER BY salary) AS quartile,
       PERCENT_RANK() OVER (ORDER BY salary) AS pct_rank,
       CUME_DIST()    OVER (ORDER BY salary) AS cume
FROM employees;
-- name | salary | quartile | pct_rank | cume
-- Eve  |   2000 |        1 |     0.00 | 0.17
-- Ana  |   3000 |        1 |     0.20 | 0.33
-- Cy   |   4000 |        2 |     0.40 | 0.50
-- Ben  |   5000 |        2 |     0.60 | 0.83
-- Fay  |   5000 |        3 |     0.60 | 0.83
-- Di   |   6000 |        4 |     1.00 | 1.00
```

(The decimals are rounded for display.)

**NTILE(n): equal-sized buckets.** A **quartile** is one of four equal groups, so `NTILE(4)` gives quartiles. It sorts the rows and deals them out by **count**: 6 rows into 4 buckets is 1 each with 2 left over, and the leftovers go to the first buckets, so the sizes are 2, 2, 1, 1. NTILE looks only at row counts, **not values**: Ben and Fay both earn 5000 but land in buckets 2 and 3. If ties must stay together, build buckets from `PERCENT_RANK` instead.

**PERCENT_RANK: position on a 0-1 line.** It is `(rank - 1) / (rows - 1)`, using `RANK` (ties share a rank). The lowest row is always 0 and the highest is 1. Cy has rank 3 of 6: (3 - 1) / 5 = 0.4. Ben and Fay share 0.6.

**CUME_DIST: share of rows at or below.** It is the fraction of rows whose value is less than or equal to this row's value. Cy: 3 of 6 rows earn 4000 or less, so 0.5. It never reaches 0, because a row always counts itself; the top row is 1.

"Top 10% of spenders" is then a filter in an outer query, such as `WHERE pct_rank >= 0.9` (or `cume > 0.9`), because window functions cannot go in `WHERE`.

> NTILE(n) deals sorted rows into n buckets of nearly equal row count, ignoring ties. PERCENT_RANK = (rank - 1) / (rows - 1), from 0 to 1; CUME_DIST = share of rows with a value at or below this one.
