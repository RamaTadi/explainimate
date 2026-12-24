**Problem.** Find the customers who placed more than 5 orders in 2025.

`orders(customer, order_date)` has 15 rows:

| customer | orders in 2024 | orders in 2025 |
|---|---|---|
| Ana | 0 | 6 |
| Ben | 2 | 5 |
| Cara | 0 | 2 |

Expected output:

| customer | orders_2025 |
|---|---|
| Ana | 6 |

**Solution**

```sql
SELECT customer, COUNT(*) AS orders_2025
FROM orders
WHERE order_date >= '2025-01-01'
  AND order_date < '2026-01-01'
GROUP BY customer
HAVING COUNT(*) > 5
ORDER BY customer;
```

**The idea.** There are two conditions, and they are about different things.

1. The date belongs to **one row**, so it goes in `WHERE`. It removes Ben's two orders from 2024 before anything is counted.
2. `GROUP BY` gathers the remaining rows into one group per customer.
3. The count belongs to a **whole group**, so it goes in `HAVING`. Ana has 6 and stays. Ben has exactly 5, which is not more than 5.

**Trap: putting the count in `WHERE`.** `WHERE COUNT(*) > 5` gives the error "aggregate functions are not allowed in WHERE". An **aggregate function**, such as `COUNT` or `SUM`, turns many rows into one value. `WHERE` runs before the groups exist, so there is nothing to count yet.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [geeksforgeeks.org](https://www.geeksforgeeks.org/sql/sql-interview-questions/), [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [dev.to](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk).

> WHERE filters rows before grouping, and HAVING filters groups after counting, so the date goes in WHERE and the count in HAVING.
