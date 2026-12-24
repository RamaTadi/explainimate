**Problem.** For each user, return their most recent log row, with all its columns.

| log_id | user_id | action | logged_at |
|---|---|---|---|
| 1 | 1 | login | 03-01 09:00 |
| 2 | 2 | upload | 03-01 10:15 |
| 3 | 1 | view | 03-02 14:30 |
| 4 | 2 | login | 03-03 08:00 |
| 5 | 3 | login | 03-03 11:20 |
| 6 | 1 | logout | 03-04 16:45 |

Expected output:

| user_id | action | logged_at |
|---|---|---|
| 1 | logout | 03-04 16:45 |
| 2 | login | 03-03 08:00 |
| 3 | login | 03-03 11:20 |

**Solution**

```sql
SELECT user_id, action, logged_at
FROM (
  SELECT *, ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY logged_at DESC, log_id DESC) AS rn
  FROM user_logs
) AS numbered
WHERE rn = 1
ORDER BY user_id;
```

**The idea.** `PARTITION BY user_id` handles each user separately. Sorting by time with `DESC` puts the newest row first, so `ROW_NUMBER` gives it number 1. The outer query keeps number 1, which is one **whole row** per user. `log_id DESC` is a tiebreaker: if two rows have the same time, the higher `log_id` wins every time.

**Trap: taking the maximum of each column.**

```sql
SELECT user_id, MAX(action), MAX(logged_at)
FROM user_logs GROUP BY user_id;
-- user 1: view, 03-04 16:45
```

User 1 did not view anything at 16:45. Each `MAX` works alone: one takes the last action in the alphabet, the other the latest time. The result mixes two different rows. If you need only the time, `MAX(logged_at)` is fine; if you need the rest of the row, pick a row.

**Listed in public interview-prep sources:** data engineer, data analyst roles. Sources: [blog.newtum.com](https://blog.newtum.com/sql-interview-questions-blog), [interviewquery.com](https://www.interviewquery.com/prep-guides/LTIMindtree-data-engineer).

> I number each user's rows from newest to oldest with ROW_NUMBER, using the log id as a tiebreaker, and keep number 1, so all columns come from the same row.
