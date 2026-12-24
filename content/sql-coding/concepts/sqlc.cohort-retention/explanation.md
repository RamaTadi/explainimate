**Problem.** A *cohort* is a group of users who signed up in the same month. *Retention* is the share of a cohort that comes back later. For each cohort, find the percentage who logged in one and two calendar months after signup.

`users`: 1 to 4 signed up in January, 5 and 6 in February.

`logins`:

| user_id | login_date |
|---|---|
| 1 | 2026-02-03 |
| 1 | 2026-02-20 |
| 2 | 2026-02-11 |
| 3 | 2026-02-14 |
| 1 | 2026-03-05 |
| 5 | 2026-03-02 |
| 6 | 2026-04-09 |

Expected output:

| cohort | size | m1_pct | m2_pct |
|---|---|---|---|
| 2026-01-01 | 4 | 75 | 25 |
| 2026-02-01 | 2 | 50 | 50 |

**Solution**

```sql
WITH visits AS (
  SELECT u.user_id,
    DATE_TRUNC('month', u.signup_date)::date AS cohort,
    DATE_TRUNC('month', l.login_date)::date AS active
  FROM users u
  LEFT JOIN logins l ON l.user_id = u.user_id
)
SELECT cohort, COUNT(DISTINCT user_id) AS size,
  100 * COUNT(DISTINCT user_id) FILTER (
    WHERE active = cohort + INTERVAL '1 month')
    / COUNT(DISTINCT user_id) AS m1_pct,
  100 * COUNT(DISTINCT user_id) FILTER (
    WHERE active = cohort + INTERVAL '2 months')
    / COUNT(DISTINCT user_id) AS m2_pct
FROM visits GROUP BY cohort ORDER BY cohort;
```

**The idea.** `DATE_TRUNC('month', ...)` turns a date into the first day of its month, so dates can be compared month to month. Then, for each cohort, count the users active one month later and divide by the cohort size. `FILTER` makes a `COUNT` look only at matching rows (PostgreSQL syntax; elsewhere, use `CASE WHEN` inside the `COUNT`).

**Traps**

- An inner `JOIN` drops user 4, who never logged in. The size falls to 3 and retention looks too good. `LEFT JOIN` keeps them.
- Without `DISTINCT`, user 1's two February logins count twice.
- Dividing whole numbers cuts off decimals, so `3 / 4` is 0. Multiply by 100 first.

**Listed in public interview-prep sources:** Accenture, Cognizant, Fractal (roles: data engineer, data scientist, data analyst). Sources: [dev.to](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk), [Aced](https://www.aced.io/blog/top-sql-data-science-interview-questions), [Dataquest](https://www.dataquest.io/blog/sql-interview-questions/), [Interview Query](https://www.interviewquery.com/interview-guides/accenture), [Interview Query 2](https://www.interviewquery.com/interview-guides/cognizant-technology-solutions-data-analyst), [Interview Query 3](https://www.interviewquery.com/interview-guides/fractal-analytics).

> I turn signup and login dates into months, keep every user with a LEFT JOIN, then count distinct active users at each month offset and divide by the cohort size.
