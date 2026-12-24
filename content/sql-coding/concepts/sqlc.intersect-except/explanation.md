**Problem.** Find the customers who ordered in **both** January and February 2026. Then find those who ordered in January but **not** in February.

| id | customer | order_date |
|---|---|---|
| 1 | Ana | 2026-01-04 |
| 2 | Ben | 2026-01-10 |
| 3 | Ana | 2026-01-22 |
| 4 | Cara | 2026-02-02 |
| 5 | Ana | 2026-02-09 |
| 6 | Dev | 2026-01-28 |
| 7 | Dev | 2026-02-15 |

Expected output:

| both months | January only |
|---|---|
| Ana | Ben |
| Dev | |

**Solution**

```sql
SELECT customer FROM orders
WHERE order_date >= '2026-01-01' AND order_date < '2026-02-01'
INTERSECT
SELECT customer FROM orders
WHERE order_date >= '2026-02-01' AND order_date < '2026-03-01';
-- Ana, Dev
```

For "January only", change one word: write `EXCEPT` in place of `INTERSECT`. The result is Ben.

**The idea.** Each `SELECT` makes a list of customers for one month. `INTERSECT` keeps the names that are in both lists. `EXCEPT` keeps the names of the first list that are not in the second. Both remove repeats, so Ana appears once even with two January orders.

The order of the queries matters for `EXCEPT`: February first and January second would return Cara. Add `ORDER BY customer` at the very end if you need sorted output.

**Trap: both months in one `WHERE`.** A filter such as "date is in January `AND` date is in February" returns nothing. `WHERE` looks at one order at a time, and one order cannot have two dates. Using `OR` is also wrong: it returns everyone who ordered in *at least one* of the months.

> I build one list of customers per month: INTERSECT gives the customers in both lists, and EXCEPT gives those in the first list but not in the second.
