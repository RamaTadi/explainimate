**Problem.** For each age group, split the time spent on sending and opening snaps into two percentages. Time spent on chat does not count.

`users`: 1 is 18-24, 2 is 25-34, 3 is 18-24

`activity`:

| user_id | kind | mins |
|---|---|---|
| 1 | send | 6 |
| 1 | chat | 8 |
| 2 | open | 9 |
| 3 | open | 2 |
| 2 | send | 3 |
| 3 | send | 2 |
| 2 | chat | 4 |

Expected output:

| age_group | send_pct | open_pct |
|---|---|---|
| 18-24 | 80.0 | 20.0 |
| 25-34 | 25.0 | 75.0 |

**Solution**

```sql
SELECT u.age_group,
  ROUND(100.0 * SUM(CASE WHEN a.kind = 'send'
    THEN a.mins ELSE 0 END) / SUM(a.mins), 1) AS send_pct,
  ROUND(100.0 * SUM(CASE WHEN a.kind = 'open'
    THEN a.mins ELSE 0 END) / SUM(a.mins), 1) AS open_pct
FROM activity a JOIN users u ON u.id = a.user_id
WHERE a.kind IN ('send', 'open')
GROUP BY u.age_group
ORDER BY u.age_group;
```

**The idea.** The join gives every activity an age group, and `WHERE` removes chat. `CASE` is an if-then-else for one row: for `send_pct` it passes on the minutes of send rows and 0 for the others. So one `SUM` holds the send minutes, and `SUM(a.mins)` holds the total. For 18-24 that is 8 of 10 minutes, or 80 percent.

**Trap: leaving chat in the total.** Without the `WHERE`, the total for 18-24 becomes 18 minutes and `send_pct` drops to 44.4. The two percentages should add up to 100. Use that as a quick check.

**Listed in public interview-prep sources:** Snapchat; data engineer, data scientist, data analyst roles. Sources: [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions).

> I join to get the age group, keep only send and open rows, and divide a conditional sum for each kind by the total of both.
