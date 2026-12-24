**Problem.** For each day, how many **different** users have logged in at least once so far? A returning user is not counted again.

| day | user_id |
|---|---|
| 2026-03-01 | ana |
| 2026-03-01 | ben |
| 2026-03-02 | ana |
| 2026-03-03 | ben |
| 2026-03-03 | cara |
| 2026-03-04 | cara |
| 2026-03-04 | dev |

Expected output:

| day | total_users |
|---|---|
| 2026-03-01 | 2 |
| 2026-03-02 | 2 |
| 2026-03-03 | 3 |
| 2026-03-04 | 4 |

**Solution**

```sql
WITH marked AS (
  SELECT day, CASE WHEN ROW_NUMBER() OVER (
      PARTITION BY user_id ORDER BY day) = 1
    THEN 1 ELSE 0 END AS is_new
  FROM logins
)
SELECT day,
  SUM(SUM(is_new)) OVER (ORDER BY day) AS total_users
FROM marked
GROUP BY day ORDER BY day;
```

**The idea.** A user should add 1 to the total only once: on their **first** login. `ROW_NUMBER` numbers each user's logins by date, so number 1 is the first one. `CASE` turns that into a flag: 1 for a new user, 0 for a returning one.

The rest is a running total. The inner `SUM(is_new)` counts the new users of each day. The outer `SUM(...) OVER (ORDER BY day)` adds them up from the first day to the current one.

March 2 has only a returning user. It adds 0, but the day still appears in the result.

**Trap: adding up daily counts.** Counting distinct users per day gives 2, 1, 2, 2. Their running total ends at 7, but only four people exist. Distinct counts of different days cannot be added, because the same person may be in several of them. `COUNT(DISTINCT user_id) OVER (ORDER BY day)` looks like a shortcut, but PostgreSQL and several other databases do not support it.

> I flag each user's first login with ROW_NUMBER, count the new users per day, and take a running sum, so nobody is counted twice.
