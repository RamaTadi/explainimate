A window function with `ORDER BY` does not always look at the whole partition. For each row it uses a **frame**: a slice of rows around the current row. You can set the frame yourself, and that is how you compute a **moving average**, the average of the last few rows, recomputed on every row.

Why care: daily numbers jump around; a 7-day moving average smooths them so the trend is visible. "Compute a 7-day moving average" is a common interview task.

**Example.** A small table `daily_sales(day, total)` with one row per day. A 3-day moving average:

```sql
SELECT day, total,
       AVG(total) OVER (
           ORDER BY day
           ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
       ) AS avg_3d
FROM daily_sales;
-- day        | total  | avg_3d
-- 2026-03-01 |  30.00 |  30.00
-- 2026-03-02 |  60.00 |  45.00
-- 2026-03-03 |  90.00 |  60.00
-- 2026-03-04 |  30.00 |  60.00
-- 2026-03-05 |  60.00 |  60.00
-- 2026-03-06 | 120.00 |  70.00
-- 2026-03-07 |  30.00 |  70.00
```

**How it works.** `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` means "the two rows before this one, plus this one". On 03-06 the frame holds 03-04, 03-05 and 03-06: (30 + 60 + 120) / 3 = 70. On the next row the frame **slides down by one**. A 7-day average is the same with `6 PRECEDING`.

**The edges.** At the start there are not enough rows: 03-01's frame holds 1 row and 03-02's holds 2, so their averages cover fewer days. If you need full windows only, also compute `COUNT(*)` over the same frame and keep rows where it equals 3.

**The frame vocabulary.** The start and end can be `UNBOUNDED PRECEDING` (the first row of the partition), `n PRECEDING`, `CURRENT ROW`, `n FOLLOWING` or `UNBOUNDED FOLLOWING` (the last row). With `ORDER BY` and **no** frame clause, the default is from the first row to the current row, which is why `SUM ... OVER (ORDER BY ...)` gives a running total. (Strictly, the default also includes rows that tie with the current row.) Without `ORDER BY`, the frame is the whole partition.

**ROWS counts rows, not days.** If a day has no row, "2 PRECEDING" reaches further back in time than you meant. Make sure every day has a row (fill the gaps first), or let PostgreSQL measure by value: `RANGE BETWEEN INTERVAL '2 days' PRECEDING AND CURRENT ROW`.

> A frame is the set of rows a window function uses for the current row. ROWS BETWEEN 6 PRECEDING AND CURRENT ROW gives a 7-row moving window that slides with each row; with ORDER BY the default frame runs from the start to the current row. ROWS counts rows, so missing days need filling.
