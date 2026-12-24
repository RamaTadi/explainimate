**Problem.** `created_utc` stores a date and time in UTC (Coordinated Universal Time, the world's reference clock). Return the total amount **per calendar day for the last 7 days**, today included. Today is 10 March, so the days are 4 to 10 March.

| created_utc | amount |
|---|---|
| 2026-03-03 18:20 | 40 |
| 2026-03-04 09:00 | 20 |
| 2026-03-04 23:50 | 30 |
| 2026-03-05 00:10 | 25 |
| 2026-03-08 12:00 | 60 |
| 2026-03-10 08:00 | 35 |
| 2026-03-10 14:30 | 15 |

Expected output:

| day | total |
|---|---|
| 2026-03-04 | 50 |
| 2026-03-05 | 25 |
| 2026-03-08 | 60 |
| 2026-03-10 | 50 |

**Solution**

```sql
SELECT created_utc::date AS day,
       SUM(amount) AS total
FROM orders
WHERE created_utc >= DATE '2026-03-10' - 6
  AND created_utc <  DATE '2026-03-10' + 1
GROUP BY day
ORDER BY day;
```

**The idea.** `WHERE` keeps everything from the start of 4 March up to, but not including, the start of 11 March. `::date` cuts off the time, so all orders of one day get the same value and fall into one group. In real use, replace the fixed date with `(NOW() AT TIME ZONE 'UTC')::date`, today's date in UTC. `::date` is PostgreSQL; the portable form is `CAST(created_utc AS DATE)`.

**Trap: "7 days" as 7 × 24 hours.** `created_utc >= NOW() - INTERVAL '7 days'`, run at 15:00, starts at 15:00 on 3 March. The result then has an **eighth, incomplete day**: 3 March with 40. Start at a midnight instead.

Days without orders do not appear, because there are no rows to group.

> I filter from midnight six days ago up to tomorrow's midnight, cut the UTC timestamp to a date, and sum per date, so every day in the result is a complete calendar day.
