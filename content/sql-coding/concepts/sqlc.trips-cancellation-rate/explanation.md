**Problem.** For each day, what share of trips was cancelled? Count a trip only if **both** its client and its driver are not banned.

`trips`:

| id | client_id | driver_id | status | day |
|---|---|---|---|---|
| 1 | 1 | 10 | completed | 2026-03-01 |
| 2 | 2 | 10 | cancelled | 2026-03-01 |
| 3 | 3 | 11 | cancelled | 2026-03-01 |
| 4 | 1 | 11 | completed | 2026-03-02 |
| 5 | 3 | 10 | completed | 2026-03-02 |
| 6 | 3 | 12 | cancelled | 2026-03-02 |
| 7 | 1 | 10 | cancelled | 2026-03-02 |

`users(id, banned)`: users 2 and 12 are banned; 1, 3, 10 and 11 are not.

Expected output:

| day | cancel_rate |
|---|---|
| 2026-03-01 | 0.50 |
| 2026-03-02 | 0.33 |

**Solution**

```sql
SELECT t.day,
  ROUND(AVG(CASE WHEN t.status = 'cancelled'
    THEN 1.0 ELSE 0 END), 2) AS cancel_rate
FROM trips t
JOIN users c ON c.id = t.client_id AND c.banned = 'No'
JOIN users d ON d.id = t.driver_id AND d.banned = 'No'
GROUP BY t.day
ORDER BY t.day;
```

**The idea.** A trip points to two different people, so join `users` **twice**: once as `c` for the client and once as `d` for the driver. Each join drops the trips where that person is banned. Then `CASE` turns every trip into 1 (cancelled) or 0 (not), and the average of ones and zeros is the share of ones: 1 of 2 on March 1, and 1 of 3 on March 2.

**Trap: checking only one side.** With only the client join, trip 6 stays in, although its driver is banned. March 2 then shows 2 of 4 = 0.50 instead of 0.33.

Also, do not write `WHERE status = 'cancelled'`. That removes the completed trips, and every rate becomes 1.

> I join users twice, once for the client and once for the driver, to keep only unbanned pairs, and then average a 1-or-0 cancelled flag per day.
