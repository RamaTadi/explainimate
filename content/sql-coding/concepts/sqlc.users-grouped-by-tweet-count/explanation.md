**Problem.** For the year 2022, show how many users posted exactly 1 tweet, exactly 2 tweets, and so on. This kind of count of counts is called a **histogram**.

| tweet_id | user_id | tweet_date |
|---|---|---|
| 1 | 11 | 2022-01-05 |
| 2 | 12 | 2022-02-10 |
| 3 | 11 | 2022-03-15 |
| 4 | 13 | 2021-12-30 |
| 5 | 13 | 2022-06-01 |
| 6 | 14 | 2022-08-20 |
| 7 | 11 | 2022-12-31 |

Expected output:

| tweet_count | users |
|---|---|
| 1 | 3 |
| 3 | 1 |

**Solution**

```sql
SELECT tweet_count, COUNT(*) AS users
FROM (
  SELECT user_id, COUNT(*) AS tweet_count
  FROM tweets
  WHERE tweet_date >= '2022-01-01'
    AND tweet_date < '2023-01-01'
  GROUP BY user_id
) AS per_user
GROUP BY tweet_count
ORDER BY tweet_count;
```

**The idea.** Group twice.

1. The inner query keeps 2022 and counts tweets **per user**. It returns one row per user: 11 has 3 tweets; 12, 13 and 14 have 1.
2. The outer query groups those rows by the count itself. Its rows are users, so `COUNT(*)` now counts **users**.

The year is written as a range: from January 1, up to but not including the next January 1. This also works if the column holds a time of day.

**Trap: users with zero tweets.** Someone who posted nothing in 2022 has no rows in the inner query, so there is no line for 0. Ask whether the zero group is wanted. If it is, start from a `users` table and `LEFT JOIN` the tweets.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [aced.io](https://www.aced.io/blog/top-sql-data-science-interview-questions).

> I count tweets per user in a subquery, then group by that count and count the users in each group.
