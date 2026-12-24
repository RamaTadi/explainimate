**Problem.** Monthly active users (MAU) is the number of **different** people who did something in a month. Count the MAU for July 2025.

| user_name | action_at |
|---|---|
| Ana | 2025-06-30 22:10 |
| Ana | 2025-07-02 09:00 |
| Ben | 2025-07-05 14:20 |
| Ana | 2025-07-19 11:45 |
| Cara | 2025-07-31 18:30 |
| Dev | 2025-08-01 00:00 |

Expected output: `3` (Ana, Ben and Cara).

**Solution**

```sql
SELECT COUNT(DISTINCT user_name) AS mau
FROM actions
WHERE action_at >= '2025-07-01'
  AND action_at < '2025-08-01';
```

**The idea.** `WHERE` keeps the actions of one month: from the first moment of July up to, but not including, the first moment of August. Then `COUNT(DISTINCT ...)` counts each person once. Ana was active twice in July but is one user.

In a real table, count a user id rather than a name, because two people can share a name.

**Trap: `BETWEEN` with a date and time.** `BETWEEN '2025-07-01' AND '2025-07-31'` looks right but gives 2. A date without a time means midnight, so the range ends at 00:00 on 31 July, when that day has only just begun. Cara's action at 18:30 is lost. Using `>=` the first day and `<` the first day of the next month works for every month, whatever its length.

**Listed in public interview-prep sources:** Facebook; data engineer, data scientist, data analyst roles. Sources: [aced.io](https://www.aced.io/blog/top-sql-data-science-interview-questions).

> I keep actions from the first of the month up to but not including the first of the next month, then count distinct users.
