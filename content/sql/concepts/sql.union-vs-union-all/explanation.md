`UNION ALL` and `UNION` stack the rows of two queries into one result. `UNION ALL` keeps **every** row. `UNION` then **removes duplicate rows**.

Why care: combining lists ("customers from Pune, plus customers with a big order") is common, and "UNION vs UNION ALL?" is one of the most asked fresher questions.

```sql
SELECT id
FROM customers
WHERE city = 'Pune'          -- gives 1, 3
UNION ALL
SELECT customer_id
FROM orders
WHERE amount > 20;           -- gives 1, 2
-- 1, 3, 1, 2   (4 rows)
```

Change `UNION ALL` to `UNION` and you get 1, 2, 3 (3 rows): customer 1 appeared in both lists, so the duplicate is dropped.

**How it works.**

1. Each query runs on its own and produces a small result.
2. `UNION ALL` puts the second result under the first. Nothing is compared, so it is cheap.
3. `UNION` does the same, then compares all the rows and keeps one copy of each distinct row, like `SELECT DISTINCT` on the combined result. That comparison is extra work, usually a sort or a hash of every row.

**Rules for both.**

- The queries must return the **same number of columns**, with compatible types. Otherwise PostgreSQL stops with an error such as `each UNION query must have the same number of columns`.
- Columns are matched **by position**, not by name. The result takes its column names from the first query, which is why the combined column is called `id`.
- Without `ORDER BY` at the very end, the row order is not guaranteed. `UNION` in particular often returns rows in a shuffled order.

**Rule of thumb.** Use `UNION ALL` by default. Use `UNION` only when duplicates can occur and you really want them removed.

> UNION ALL appends the results of two queries and keeps every row; UNION also removes duplicate rows, which costs a sort or hash. Both need the same number of compatible columns, matched by position.
