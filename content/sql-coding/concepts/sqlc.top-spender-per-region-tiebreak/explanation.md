**Problem.** For each region, find the user with the **highest total spending**. If totals are equal, the lowest `user_id` wins.

| user_id | region | amount |
|---|---|---|
| 7 | East | 60 |
| 5 | West | 90 |
| 3 | East | 40 |
| 2 | West | 50 |
| 3 | East | 40 |
| 2 | West | 30 |
| 7 | East | 20 |

Expected output:

| region | user_id | total |
|---|---|---|
| East | 3 | 80 |
| West | 5 | 90 |

**Solution**

```sql
SELECT region, user_id, total
FROM (
  SELECT region, user_id, SUM(amount) AS total,
    ROW_NUMBER() OVER (PARTITION BY region
      ORDER BY SUM(amount) DESC, user_id) AS rn
  FROM orders
  GROUP BY region, user_id
) AS ranked
WHERE rn = 1 ORDER BY region;
```

**The idea.** There are two steps, in this order. First `GROUP BY region, user_id` adds up the orders, giving one total per user. Then `ROW_NUMBER` numbers those totals inside each region, highest first. Window functions run after `GROUP BY`, so `SUM(amount)` can be used inside `OVER`. The outer query keeps number 1.

In East, users 3 and 7 both spent 80. The second sort key, `user_id`, decides: 3 comes before 7.

**Trap: leaving out the tiebreaker.** With only `ORDER BY SUM(amount) DESC`, users 3 and 7 are equal. `ROW_NUMBER` must still give one of them number 1, and the choice is arbitrary. The answer could change from one run to the next, and nobody would see an error. `RANK` is not a fix here: it gives both users 1 and returns two rows for East.

A second mistake is ranking single orders instead of totals. User 7 has the biggest order in East (60), but that is not the question.

> I total the spending per region and user, number the totals inside each region with ROW_NUMBER ordered by total descending and then user ID, and keep number 1.
