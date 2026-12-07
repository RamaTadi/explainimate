`FIRST_VALUE(x)` returns `x` from the **first** row of the window's frame, and `LAST_VALUE(x)` from the **last** row. They answer questions like "beside each employee, who is the top earner in their department?". The catch is `LAST_VALUE`, which looks broken until you know about frames. "Why does LAST_VALUE return the current row?" is a known interview trap.

**FIRST_VALUE works as expected.**

```sql
SELECT name, dept, salary,
       FIRST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary DESC) AS top_earner
FROM employees;
-- Fay, Cy and Ana (Sales) all get Fay; Di and Ben (IT) get Di; Eve (HR) gets Eve
```

**LAST_VALUE seems to fail.** Swap in `LAST_VALUE(name)` with the same `OVER`, hoping for the lowest earner. Sales gives Fay → Fay, Cy → Cy, Ana → Ana: every row gets **its own name**.

**Why: the default frame.** The **frame** is the slice of the partition a window function actually uses for the current row. When `OVER` has an `ORDER BY` but no frame clause, the frame runs **from the first row of the partition to the current row**, not to the end. That is what makes running totals work. So on Cy's row the frame is just Fay and Cy, and its last row is Cy. `FIRST_VALUE` was fine only because the first row is always in the frame.

(Strictly, the default frame also includes rows that tie with the current row on the `ORDER BY` value, so with ties LAST_VALUE returns the last of the tied rows.)

**Fix 1: extend the frame to the whole partition.**

```sql
SELECT name, dept, salary,
       LAST_VALUE(name) OVER (
           PARTITION BY dept ORDER BY salary DESC
           ROWS BETWEEN UNBOUNDED PRECEDING
                    AND UNBOUNDED FOLLOWING
       ) AS lowest_earner
FROM employees;
-- Sales rows all get Ana, IT rows get Ben, HR gets Eve
```

`UNBOUNDED FOLLOWING` means "up to the last row of the partition", so every row's frame is the whole department.

**Fix 2: flip the order.** The lowest earner is the first row when sorted ascending: `FIRST_VALUE(name) OVER (PARTITION BY dept ORDER BY salary ASC)`. No frame clause needed, which many people find clearer.

> FIRST_VALUE and LAST_VALUE read the first and last row of the frame. With ORDER BY, the default frame stops at the current row, so LAST_VALUE returns the current row. Add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING, or use FIRST_VALUE with the order reversed.
