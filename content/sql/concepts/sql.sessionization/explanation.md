**Sessionization** cuts a stream of events into sessions. A **session** is a burst of activity; a new one starts when the user has been idle for longer than a chosen limit, often 30 minutes.

Why care: "split user events into sessions after 30 minutes of inactivity" is a common analytics interview task. It builds on gaps and islands, but needs a different trick.

```sql
-- user 1 events: 09:00, 09:10, 09:25, 10:30, 10:40, 13:00
WITH flagged AS (
  SELECT user_id, event_time,
         CASE WHEN event_time - LAG(event_time) OVER (
                     PARTITION BY user_id ORDER BY event_time)
                   <= INTERVAL '30 minutes'
              THEN 0 ELSE 1 END AS new_session
  FROM events
)
SELECT user_id, event_time,
       SUM(new_session) OVER (
         PARTITION BY user_id ORDER BY event_time) AS session_id
FROM flagged;
-- session_id: 1, 1, 1, 2, 2, 3
```

**Three steps.**

1. **Measure the gap.** `LAG(event_time)` reads the previous event's time for the same user. Subtracting gives the gap: none, 10, 15, 65, 10 and 140 minutes.
2. **Flag session starts.** The `CASE` gives **1** where a new session begins: a gap over 30 minutes, or no previous event at all (the first event's gap is NULL, the comparison is not true, so it falls to `ELSE 1`). Flags: 1, 0, 0, 1, 0, 1.
3. **Running sum of the flags.** `SUM(...) OVER (ORDER BY event_time)` is a running total: each row adds up every flag so far. It rises by one at each session start and stays flat inside a session: 1, 1, 1, 2, 2, 3. That total **is the session number**.

`PARTITION BY user_id` restarts all of this for each user. From here, `GROUP BY user_id, session_id` gives each session's start, end and number of events.

**Why not "value minus ROW_NUMBER"?** That trick needs values that step by exactly one inside a run, like consecutive days. Events inside a session are irregular, 10 or 15 minutes apart, so the difference is not constant. Flag-then-sum works for any rule about the gap.

**Check it.** Count the flags: three 1s means three sessions. Every session should start on a flagged row.

> To sessionize, use LAG to get each event's gap from the previous one, flag 1 where the gap exceeds the limit or there is no previous event, and take a running SUM of the flags per user as the session id.
