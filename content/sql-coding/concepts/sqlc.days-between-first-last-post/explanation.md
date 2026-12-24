**Problem.** For every user with at least two posts in 2021, find the number of days between their first and last post of that year.

| user_id | post_date |
|---|---|
| 1 | 2021-03-01 |
| 3 | 2020-12-30 |
| 1 | 2021-01-05 |
| 2 | 2021-03-10 |
| 3 | 2021-02-11 |
| 1 | 2021-01-20 |
| 3 | 2021-02-01 |

Expected output:

| user_id | days_between |
|---|---|
| 1 | 55 |
| 3 | 10 |

**Solution**

```sql
SELECT user_id,
  MAX(post_date) - MIN(post_date) AS days_between
FROM posts
WHERE post_date >= '2021-01-01'
  AND post_date < '2022-01-01'
GROUP BY user_id
HAVING COUNT(*) >= 2;
```

**The idea.** `WHERE` first keeps the posts of 2021. `GROUP BY` collects each user's posts, and `HAVING` drops users with a single post. In each remaining group, `MIN` is the earliest date and `MAX` the latest. In PostgreSQL, subtracting two dates gives a whole number of days; other databases use a function such as `DATEDIFF`.

**Trap: a column with a time of day.** If `post_date` is a timestamp (date plus time), the subtraction gives a length of time such as `54 days 12:00:00`, not a number. Turn both into dates first:

```sql
MAX(post_date)::date - MIN(post_date)::date
```

`::date` is PostgreSQL's short form of the portable `CAST(... AS date)`.

**Listed in public interview-prep sources:** Facebook; data engineer, data scientist, data analyst roles. Sources: [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions).

> I filter to the year, group by user, keep groups with at least two posts, and subtract the minimum date from the maximum date.
