**Problem.** Find the customers who bought something in **two calendar months in a row**. December and the following January count too.

| customer | bought_on |
|---|---|
| Asha | 2025-12-20 |
| Asha | 2026-01-05 |
| Ben | 2026-01-10 |
| Ben | 2026-01-28 |
| Ben | 2026-03-02 |
| Cara | 2026-02-14 |
| Cara | 2026-03-30 |

Expected output:

| customer |
|---|
| Asha |
| Cara |

**Solution**

```sql
SELECT DISTINCT customer
FROM (
  SELECT customer, month, LAG(month) OVER (
    PARTITION BY customer ORDER BY month) AS prev
  FROM (SELECT DISTINCT customer,
      DATE_TRUNC('month', bought_on) AS month
    FROM purchases) AS m
) AS t
WHERE month = prev + INTERVAL '1 month';
```

**The idea.** Work from the inside out.

1. `DATE_TRUNC('month', ...)` replaces each date with the **first day of its month**. `DISTINCT` then leaves one row per customer and month, so Ben's two January purchases become one.
2. `LAG(month)` puts the customer's previous active month on each row.
3. The two months are in a row when the previous month plus one month is exactly this month.

Ben has January and March: January plus one month is February, so Ben is out. The outer `DISTINCT` lists a customer once, even with several such pairs.

`DATE_TRUNC` and `INTERVAL` are PostgreSQL style. In other databases, `year * 12 + month` gives a month number that keeps counting across years.

**Trap: comparing only the month number.** With `EXTRACT(MONTH FROM ...)`, December is 12 and January is 1. The test 12 + 1 = 1 fails, so Asha is missed. Checking for "at most 31 days apart" fails too: Cara's purchases are 44 days apart, but in neighbouring months.

> I reduce purchases to one row per customer and month, use LAG to get the previous month, and keep customers where it is exactly one month earlier.
