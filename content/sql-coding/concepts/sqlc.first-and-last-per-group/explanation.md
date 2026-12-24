**Problem.** Return one row per customer with the amount of their **first** order and of their **most recent** order.

| id | customer | day | amount |
|---|---|---|---|
| 1 | Ana | 2026-01-03 | 50 |
| 2 | Ben | 2026-01-05 | 80 |
| 3 | Ana | 2026-01-09 | 20 |
| 4 | Ana | 2026-01-20 | 35 |
| 5 | Ben | 2026-02-01 | 60 |
| 6 | Cara | 2026-02-04 | 45 |

Expected output:

| customer | first_amount | last_amount |
|---|---|---|
| Ana | 50 | 35 |
| Ben | 80 | 60 |
| Cara | 45 | 45 |

**Solution**

```sql
WITH numbered AS (
  SELECT customer, amount,
    ROW_NUMBER() OVER (PARTITION BY customer
      ORDER BY day, id) AS from_start,
    ROW_NUMBER() OVER (PARTITION BY customer
      ORDER BY day DESC, id DESC) AS from_end
  FROM orders
)
SELECT customer,
  MAX(CASE WHEN from_start = 1
    THEN amount END) AS first_amount,
  MAX(CASE WHEN from_end = 1
    THEN amount END) AS last_amount
FROM numbered
GROUP BY customer
ORDER BY customer;
```

**The idea.** Number each customer's orders twice: once from the oldest and once from the newest. The first order has `from_start = 1` and the last has `from_end = 1`.

Then fold each customer into one row. `CASE` keeps the amount only on the row we want and gives NULL (no value) on the others. `MAX` ignores NULLs, so it simply returns the one amount that is left. Nothing is really being compared.

Cara has one order. It is both first and last, so it appears twice.

**Trap: `MIN(amount)` and `MAX(amount)`.** They give the smallest and largest amounts, not the first and last. For Ana that would be 20 and 50, but the last order was 35. "First" is about the **date**, while the value we return is the **amount**.

Two orders on the same day are ordered by `id`, so the answer is always the same.

> I number each customer's orders from both ends, then use MAX with CASE to put the rank-1 amounts into one row per customer.
