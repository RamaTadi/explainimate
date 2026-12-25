A **running total** (or cumulative sum) is, on each row, the sum of that row and every row before it. In SQL you get it by adding `ORDER BY` inside `OVER`.

Why care: revenue to date, balance after each transaction and "the day sales passed 1000" are all running totals. "How do you compute a running total?" is a very common interview question.

**Example.**

```sql
SELECT id, ordered_on, amount,
       SUM(amount) OVER (ORDER BY ordered_on) AS running_total
FROM orders;
-- id  | ordered_on | amount | running_total
-- 101 | 2026-01-05 |  30.00 |         30.00
-- 102 | 2026-01-07 |  12.50 |         42.50
-- 103 | 2026-02-11 |   8.00 |         50.50
-- 104 | 2026-02-14 |  45.00 |         95.50
```

**How it works.** With empty `OVER ()`, the window is all rows, so every row gets 95.50. Adding `ORDER BY ordered_on` changes the window: for each row it now runs **from the first row up to the current row**. Order 101 sees only itself (30.00); order 102 sees 101 and 102 (42.50); and so on until the last row sees everything (95.50). The set of rows a window function actually uses for the current row is called its **frame**; here the frame grows by one row at a time.

The same trick works for any aggregate: `COUNT(*) OVER (ORDER BY ordered_on)` counts orders so far, `AVG(amount) OVER (...)` gives a running average.

**Per group.** Add `PARTITION BY` and the total restarts for each group. `SUM(amount) OVER (PARTITION BY customer_id ORDER BY ordered_on)` gives customer 1 30.00 then 38.00, while customers 2 and 3 start fresh.

**The trap: ties.** Rows with the **same** `ORDER BY` value are treated as one step. If another 20.00 order were also placed on 2026-02-14, **both** February 14 rows would show 115.50, because each row's frame includes every row with its date. If you want one step per row, add a tiebreaker so the order is unique: `ORDER BY ordered_on, id` gives 95.50 then 115.50. (The next lesson shows how to set the frame exactly.)

> ORDER BY inside OVER makes the aggregate cumulative: the frame runs from the first row of the partition to the current row. PARTITION BY restarts it per group, and tied ORDER BY values share a total unless you add a tiebreaker.
