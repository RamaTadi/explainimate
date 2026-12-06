**Gaps and islands** is the problem of finding runs of consecutive values. An **island** is an unbroken run, like login days with no day missed. A **gap** is where the run breaks.

Why care: "find each user's longest streak of consecutive login days" is a favourite medium-level interview question, and it has a neat trick.

```sql
-- user 1 logged in on Jan 1, 2, 3, 5, 6 and 9
WITH numbered AS (
  SELECT login_day,
         login_day - ROW_NUMBER() OVER (ORDER BY login_day)::int AS grp
  FROM logins
)
SELECT MIN(login_day) AS start_day, MAX(login_day) AS end_day,
       COUNT(*) AS days
FROM numbered
GROUP BY grp
ORDER BY days DESC;
-- 2026-01-01 | 2026-01-03 | 3
-- 2026-01-05 | 2026-01-06 | 2
-- 2026-01-09 | 2026-01-09 | 1
```

**Why it works: day minus row number.** `ROW_NUMBER()` numbers the login days 1, 2, 3, ... in date order. Inside a streak, the date goes up by one day and the row number goes up by one, so **their difference stays the same**:

- Jan 1 − 1, Jan 2 − 2, Jan 3 − 3 → all Dec 31
- Jan 5 − 4, Jan 6 − 5 → both Jan 1
- Jan 9 − 6 → Jan 3

When a day is missed, the date jumps further than the row number, so the difference changes. The difference is meaningless as a date, but it is a perfect **label** for each island. `GROUP BY` that label gives each streak's start, end and length. The longest streak here is 3 days.

`::int` turns the row number into a plain integer, because PostgreSQL can subtract an integer number of days from a date.

**Where LAG fits.** `login_day - LAG(login_day) OVER (ORDER BY login_day)` gives the distance to the previous login. A distance above 1 marks a gap. That finds the breaks, but the row-number trick also labels the islands in one step.

**Real data, two checks.**
- Many users: add `PARTITION BY user_id` inside `OVER` and group by `user_id, grp`.
- Several logins on one day: reduce to distinct days first. A repeated day raises the row number without raising the date and breaks the streak.

> For consecutive runs, subtract ROW_NUMBER() (ordered by the value) from the value: it stays constant inside each run, so GROUP BY that difference gives each island's start, end and length.
