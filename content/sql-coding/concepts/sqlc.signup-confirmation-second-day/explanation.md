**Problem.** New users receive a text message and can confirm their account. Find the users who confirmed on the second day, meaning exactly one day after they signed up.

`signups`:

| user_id | signup_date |
|---|---|
| 1 | 2026-06-01 |
| 2 | 2026-06-01 |
| 3 | 2026-06-02 |
| 4 | 2026-06-03 |

`texts`:

| user_id | action | action_date |
|---|---|---|
| 1 | Confirmed | 2026-06-01 |
| 2 | Not confirmed | 2026-06-01 |
| 2 | Confirmed | 2026-06-02 |
| 3 | Confirmed | 2026-06-04 |
| 4 | Not confirmed | 2026-06-04 |

Expected output: `user_id` 2.

**Solution**

```sql
SELECT s.user_id
FROM signups s
JOIN texts t ON t.user_id = s.user_id
WHERE t.action = 'Confirmed'
  AND t.action_date = s.signup_date + 1;
```

**The idea.** The two dates are in different tables, so the `JOIN` puts them on one row. `WHERE` then checks two things on that row: the user confirmed, and the action happened one day after sign-up. In PostgreSQL, adding 1 to a date gives the next day. Other databases use `DATE_ADD` or `DATEADD`.

**Trap: columns that also store a time.** If both columns are timestamps (date plus time), sign-up at 09:00 plus one day is 09:00 the next day. A confirmation at 14:30 is not equal to that, so it is missed. Compare only the date parts:

```sql
CAST(t.action_date AS date) = CAST(s.signup_date AS date) + 1
```

**Listed in public interview-prep sources:** TikTok; data scientist, data analyst roles. Sources: [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions).

> I join sign-ups to their confirmations and keep the rows where the confirmation date equals the sign-up date plus one day, comparing dates and not times.
