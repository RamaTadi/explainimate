**Problem.** A **session** is a burst of activity. A new one starts when a user was quiet for *more than* 30 minutes. Return each session's start, end, duration and number of events.

Events (all on one day):

- user A: 10:00, 10:20, 10:50, 11:30, 11:40
- user B: 10:05, 10:15

Expected output:

| user_id | session_no | started | ended | duration | events |
|---|---|---|---|---|---|
| A | 1 | 10:00 | 10:50 | 50 min | 3 |
| A | 2 | 11:30 | 11:40 | 10 min | 2 |
| B | 1 | 10:05 | 10:15 | 10 min | 2 |

**Solution**

```sql
WITH flagged AS (
  SELECT user_id, event_time,
    CASE WHEN event_time - LAG(event_time) OVER w
        <= INTERVAL '30 minutes'
      THEN 0 ELSE 1 END AS is_new
  FROM events
  WINDOW w AS (PARTITION BY user_id ORDER BY event_time)
), numbered AS (
  SELECT user_id, event_time,
    SUM(is_new) OVER (PARTITION BY user_id
      ORDER BY event_time) AS session_no
  FROM flagged
)
SELECT user_id, session_no,
  MIN(event_time) AS started, MAX(event_time) AS ended,
  MAX(event_time) - MIN(event_time) AS duration,
  COUNT(*) AS events
FROM numbered
GROUP BY user_id, session_no
ORDER BY user_id, session_no;
```

**The idea.**

1. **Flag.** `LAG` reads the user's previous event time. A gap of up to 30 minutes gets 0, anything else gets 1. A first event has no previous time, so it also gets 1.
2. **Number.** A running total of the flags goes up by 1 at each new session.
3. **Group.** One row per user and session number.

`INTERVAL` is PostgreSQL style. Other databases compare minutes with a function such as `DATEDIFF`.

**Trap: the exact limit.** 10:20 to 10:50 is exactly 30 minutes. That is not *more than* 30, so the session continues. Using `<` instead of `<=` would split it.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dev.to](https://dev.to/datadriven/top-12-sql-interview-problems-for-data-engineers-with-answers-4698), [dev.to](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk), [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/).

> I flag events that come more than 30 minutes after the user's previous one, use a running total of the flags as a session number, and group by it.
