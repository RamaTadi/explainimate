**Problem.** Find the customers whose order amount went up with **every** new order. A customer with only one order does not count.

| id | customer | ordered_on | amount |
|---|---|---|---|
| 1 | Ana | 2026-01-03 | 20 |
| 2 | Ben | 2026-01-05 | 50 |
| 3 | Ana | 2026-02-10 | 35 |
| 4 | Ben | 2026-02-12 | 40 |
| 5 | Cara | 2026-02-20 | 90 |
| 6 | Ana | 2026-03-01 | 60 |
| 7 | Ben | 2026-03-15 | 70 |

Expected output:

| customer |
|---|
| Ana |

**Solution**

```sql
WITH steps AS (
  SELECT customer,
    amount - LAG(amount) OVER (
      PARTITION BY customer ORDER BY ordered_on, id) AS diff
  FROM orders
)
SELECT customer FROM steps
GROUP BY customer
HAVING MIN(diff) > 0;
```

**The idea.** `LAG(amount)` reads the amount of the same customer's previous order, so `diff` is the step from one order to the next. Ana has steps 15 and 25. Ben has -10 and 30.

"Every step is above 0" means the same as "the **smallest** step is above 0". So make one group per customer and test `MIN(diff)`.

A first order has no previous one, so its step is NULL ("no value"), and `MIN` skips it. Cara has only a NULL, so the minimum is NULL. `NULL > 0` is not true, and Cara is left out. Ask the interviewer if that is what they want.

Two orders with the same amount give a step of 0, which is not an increase. For "never went down", write `>= 0`.

**Trap: `WHERE diff > 0`.** This removes the row with Ben's drop *before* the groups are made. Ben still has the step of 30 and appears in the result. `WHERE` can tell you that a customer had *some* increase, but not that *all* steps were increases.

> I calculate each step with LAG per customer, group by customer, and keep those whose smallest step is above zero, because then all steps are.
