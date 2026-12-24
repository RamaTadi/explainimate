**Problem.** Find each user's longest **streak**: the most days in a row with a login and no missed day.

| user_id | login_date |
|---|---|
| 1 | 2026-03-02 |
| 1 | 2026-03-03 |
| 1 | 2026-03-04 |
| 1 | 2026-03-07 |
| 2 | 2026-03-01 |
| 2 | 2026-03-04 |
| 2 | 2026-03-05 |

Expected output:

| user_id | longest_streak |
|---|---|
| 1 | 3 |
| 2 | 2 |

**Solution**

```sql
WITH marked AS (
  SELECT user_id, login_date - ROW_NUMBER() OVER (
    PARTITION BY user_id ORDER BY login_date)::int AS grp
  FROM logins),
streaks AS (SELECT user_id, COUNT(*) AS days
  FROM marked GROUP BY user_id, grp)
SELECT user_id, MAX(days) AS longest_streak
FROM streaks GROUP BY user_id;
```

**The idea.** `ROW_NUMBER` numbers each user's logins 1, 2, 3 by date. Inside a streak, the date and the number both grow by one, so **date minus number stays the same**. After a missed day the result changes. That value, `grp`, is a label for the streak. Group by it, count the days, and take the maximum per user.

PostgreSQL can subtract a whole number from a date; `::int` (portable: `CAST(... AS int)`) gives the row number the right type. Other databases use a function such as `DATE_SUB` or `DATEADD`.

**Trap: two logins on one day.** The number grows but the date does not, so the streak breaks: a second login on March 3 turns user 1's 3 into 2. Remove repeated days first:

```sql
FROM (SELECT DISTINCT user_id, login_date
      FROM logins) AS d
```

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dev.to](https://dev.to/datadriven/top-12-sql-interview-problems-for-data-engineers-with-answers-4698), [datacamp.com](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners).

> Date minus row number is constant inside a streak, so I group by that difference, count the days, and take the maximum per user, after removing duplicate days.
