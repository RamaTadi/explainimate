**Problem.** Today is 15 May 2026. Find customers with **at least two orders last quarter** (January to March) and **no order this month** (May).

| customer | ordered_on |
|---|---|
| Ana | 2026-01-10 |
| Ben | 2026-02-03 |
| Ben | 2026-02-20 |
| Ana | 2026-03-05 |
| Cy | 2026-03-12 |
| Ana | 2026-04-20 |
| Ben | 2026-05-04 |

Expected output: Ana.

**Solution**

```sql
SELECT customer
FROM orders
GROUP BY customer
HAVING COUNT(*) FILTER (
    WHERE ordered_on >= '2026-01-01'
      AND ordered_on <  '2026-04-01') >= 2
   AND COUNT(*) FILTER (
    WHERE ordered_on >= '2026-05-01') = 0;
```

**The idea.** Make one group per customer and count twice. `FILTER` lets a `COUNT` look only at some rows of the group: the first counts last quarter's orders, the second counts this month's. `HAVING` then tests both numbers.

- Ana: 2 last quarter, 0 this month. Kept. The April order is in neither period, so it changes nothing.
- Ben: 2 and 1. Dropped, because of the May order.
- Cy: 1 and 0. Dropped.

`FILTER` works in PostgreSQL. The portable form is `SUM(CASE WHEN … THEN 1 ELSE 0 END)`.

**Trap: filtering the quarter in `WHERE`.** A first try is `WHERE ordered_on` in January to March, then `HAVING COUNT(*) >= 2`. It returns Ana **and Ben**. `WHERE` runs before the groups are made, so Ben's May order is already gone and nothing can check it. Keep the rows of both periods and separate them inside the counts.

> I group by customer and use two filtered counts in HAVING: at least two orders last quarter, and zero this month. I don't filter the quarter in WHERE, because that would hide this month's orders.
