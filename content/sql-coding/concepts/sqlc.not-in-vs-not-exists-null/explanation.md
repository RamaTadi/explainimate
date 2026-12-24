**Problem.** Find customers without orders. The first query returns nothing. Why, and how do you fix it?

| customers.id | name |
|---|---|
| 1 | Ana |
| 2 | Ben |
| 3 | Cara |
| 4 | Dev |

| orders.id | customer_id |
|---|---|
| 101 | 1 |
| 102 | 3 |
| 103 | NULL |

Expected output: Ben, Dev.

```sql
SELECT name
FROM customers
WHERE id NOT IN (
  SELECT customer_id FROM orders);
-- 0 rows
```

**Solution**

```sql
SELECT c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id);
-- Ben, Dev
```

**Why `NOT IN` fails.** NULL means "value unknown". For Ben, `2 NOT IN (1, 3, NULL)` means `2 <> 1 AND 2 <> 3 AND 2 <> NULL`. The last comparison is neither true nor false but UNKNOWN, so the whole test is UNKNOWN. `WHERE` keeps only TRUE rows. Ana and Cara fail because they are in the list, and everyone else fails because of the NULL. One NULL empties the result, without any error.

**Why `NOT EXISTS` works.** It asks whether a matching order row exists. The NULL row never matches Ben, so no row is found and Ben stays.

**Alternative.** Removing the NULLs also works: add `WHERE customer_id IS NOT NULL` inside the `NOT IN` subquery. It is easy to forget, so `NOT EXISTS` is the safer habit.

> If the subquery returns a NULL, NOT IN can never be true and I get zero rows, so for "has no match" I use NOT EXISTS.
