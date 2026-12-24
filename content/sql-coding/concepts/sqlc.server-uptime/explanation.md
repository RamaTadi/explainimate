**Problem.** A log stores when each server started and stopped. Add up the time all servers were running (their uptime). All events are on the same day.

| server | status | at |
|---|---|---|
| A | start | 08:00 |
| B | start | 09:00 |
| A | stop | 12:00 |
| B | stop | 13:00 |
| A | start | 14:00 |
| A | stop | 17:00 |

Expected output: `11:00:00`, which is 11 hours.

**Solution**

```sql
SELECT SUM(next_at - at) AS uptime
FROM (
  SELECT status, at,
    LEAD(at) OVER (
      PARTITION BY server ORDER BY at) AS next_at
  FROM server_log
) AS paired
WHERE status = 'start';
```

**The idea.** A start and its stop are on two different rows, and we need them on one row to subtract. `LEAD(at)` reads the time from the **next** row. `PARTITION BY server` keeps each server separate, and `ORDER BY at` puts its events in time order. So every start row now also holds the time of its stop.

The outer query keeps only the start rows, because the time from a stop to the next start is downtime. Server A ran 4 + 3 hours and server B ran 4 hours.

Subtracting two times like this is PostgreSQL style. Other databases use a function, such as `TIMESTAMPDIFF` in MySQL.

**Trap: forgetting `PARTITION BY server`.** Then "next row" means the next event of any server. A's start at 08:00 is paired with B's start at 09:00, and the total becomes 7 hours.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [aced.io](https://www.aced.io/blog/top-sql-data-science-interview-questions).

> I use LEAD, partitioned by server and ordered by time, to put each stop next to its start, then sum the differences on the start rows.
