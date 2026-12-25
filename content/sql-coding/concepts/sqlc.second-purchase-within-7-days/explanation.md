**Problem.** Find users whose **second purchase day** is 1 to 7 days after their **first**. Several purchases on one day count as one day.

| user_id | day |
|---|---|
| 1 | Mar 2 |
| 1 | Mar 9 |
| 2 | Mar 1 |
| 2 | Mar 12 |
| 2 | Mar 15 |
| 3 | Mar 5 |
| 3 | Mar 5 |

Expected output: user 1.

**Solution**

```sql
SELECT user_id
FROM (
  SELECT user_id, day, LAG(day) OVER w AS prev_day,
    ROW_NUMBER() OVER w AS n
  FROM (SELECT DISTINCT user_id, day
        FROM purchases) AS days
  WINDOW w AS (PARTITION BY user_id ORDER BY day)
) AS numbered
WHERE n = 2 AND day - prev_day <= 7;
```

**The idea.** `DISTINCT` first turns purchases into purchase *days*. `ROW_NUMBER` then numbers each user's days in order, and `LAG` reads the day before. Row 2 therefore holds the second day and, in `prev_day`, the first one. Subtracting two dates in PostgreSQL gives the number of days. It is always at least 1, because the days are distinct. `WINDOW w` just gives the shared window a name, so we write it once.

User 1: Mar 9 − Mar 2 = 7, kept. User 2: 11 days, dropped. User 3 bought twice, but on one day, so there is no row with `n = 2`.

**Trap: comparing any two purchases.**

```sql
SELECT DISTINCT a.user_id
FROM purchases a JOIN purchases b
  ON b.user_id = a.user_id
 AND b.day - a.day BETWEEN 1 AND 7;   -- 1 and 2
```

This returns user 2 as well, because Mar 12 and Mar 15 are close together. But those are the second and third days. The question is about the first and second only, so you must number the days.

> I reduce purchases to distinct days, number them per user, and keep users whose second day is at most seven days after the first.
