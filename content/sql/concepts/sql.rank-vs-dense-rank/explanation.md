`ROW_NUMBER`, `RANK` and `DENSE_RANK` all number rows in the order given inside `OVER`. They give the same answer until two rows **tie**, and then each handles the tie differently.

Why care: "RANK vs DENSE_RANK?" and "find the third-highest salary" are classic interview questions, and the wrong choice returns the wrong row or no row at all.

**Example.** Rank all employees by salary. Ben and Fay both earn 5000:

```sql
SELECT name, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC) AS rn,
       RANK()       OVER (ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS dr
FROM employees;
-- name | salary | rn | rnk | dr
-- Di   |   6000 |  1 |   1 |  1
-- Ben  |   5000 |  2 |   2 |  2
-- Fay  |   5000 |  3 |   2 |  2
-- Cy   |   4000 |  4 |   4 |  3
-- Ana  |   3000 |  5 |   5 |  4
-- Eve  |   2000 |  6 |   6 |  5
```

**How each one treats the tie.**

- **`ROW_NUMBER`** never repeats: Ben and Fay get 2 and 3, and which one gets which is arbitrary.
- **`RANK`** gives tied rows the **same** number, then **skips**: two people share 2nd place, so nobody is 3rd and Cy is 4th. Think of a race with two silver medals and no bronze. A row's rank is 1 + the number of rows ahead of it.
- **`DENSE_RANK`** also gives tied rows the same number, but **never skips**: Cy is 3rd. A row's dense rank is 1 + the number of *different values* ahead of it.

All three restart in every partition when you add `PARTITION BY`.

**Why it matters: the Nth highest.** "Third-highest salary" means the third *different* salary, 4000. Compute the rank in a subquery, then filter:

- `WHERE dr = 3` returns Cy, 4000. Correct.
- `WHERE rnk = 3` returns **no rows**, because RANK skipped 3.
- `WHERE rn = 3` returns Fay, 5000, a tied second salary. Wrong.

So pick by the question: `DENSE_RANK` for "Nth highest value", `RANK` for competition-style places where ties push the next person down, and `ROW_NUMBER` when you need exactly one row per position (with a tiebreaker column).

> All three number rows in the OVER order. On ties ROW_NUMBER gives different numbers, RANK gives the same number then skips, DENSE_RANK gives the same number with no gap. For the Nth highest value, filter on DENSE_RANK = N.
