**Problem.** Find the unusual payments: those whose amount is more than two standard deviations away from the average, above or below.

| id | amount |
|---|---|
| 1 | 48 |
| 2 | 52 |
| 3 | 50 |
| 4 | 46 |
| 5 | 54 |
| 6 | 50 |
| 7 | 120 |

Expected output: payment 7, with amount 120.

**Solution**

```sql
WITH stats AS (
  SELECT AVG(amount) AS mean,
    STDDEV(amount) AS sd
  FROM payments
)
SELECT id, amount
FROM payments CROSS JOIN stats
WHERE ABS(amount - mean) > 2 * sd;
```

**The idea.** The **mean** is the ordinary average, here 60. The **standard deviation** says roughly how far values usually lie from the mean, here about 26.58. A value far outside the usual distance is called an **outlier**.

1. `stats` works out both numbers once, giving a single row.
2. `CROSS JOIN` puts that row next to every payment.
3. `ABS` removes the minus sign, so the test works on both sides of the mean. Two standard deviations are 53.17. Payment 7 is 60 away, so it is returned.

You cannot write `WHERE amount > AVG(amount)` directly, because `WHERE` looks at one row at a time, before any average exists.

**Trap: the outlier changes the ruler.** The 120 is part of the average it is compared with. Without it, the mean is 50 and the standard deviation only 2.83. In small data, one huge value can stretch the range so much that a smaller outlier hides inside it. A common alternative is based on **quartiles** (the values a quarter and three quarters of the way through the sorted list), because one extreme value hardly moves them.

**Listed in public interview-prep sources:** Flipkart; data scientist, data analyst roles. Sources: [acciojob.com](https://acciojob.com/interview-kit/flipkart-data-analyst-business-analyst).

> I compute the mean and standard deviation once in a CTE, cross join them to every row, and keep rows where the absolute distance is more than two standard deviations.
