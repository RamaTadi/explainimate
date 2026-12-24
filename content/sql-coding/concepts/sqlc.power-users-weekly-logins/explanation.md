**Problem.** Find clients who average **more than 5 logins per week** over the four weeks from 2 to 29 March. `clients` holds the names and `logins` has one row per login. Counted per week, the rows look like this:

| client | week 1 | week 2 | week 3 | week 4 |
|---|---|---|---|---|
| Acme | 6 | 7 | 5 | 6 |
| Bolt | 9 | 0 | 0 | 7 |
| Cora | 3 | 4 | 2 | 3 |

Expected output:

| name | per_week |
|---|---|
| Acme | 6.0 |

**Solution**

```sql
SELECT c.name, COUNT(*) / 4.0 AS per_week
FROM clients c
JOIN logins l ON l.client_id = c.client_id
WHERE l.login_date >= '2026-03-02'
  AND l.login_date <  '2026-03-30'
GROUP BY c.client_id, c.name
HAVING COUNT(*) / 4.0 > 5;
```

**The idea.** The average per week is all logins divided by the number of weeks. `WHERE` keeps the four weeks, `GROUP BY` makes one group per client, and `COUNT(*)` counts its logins: 24 for Acme, 16 for Bolt, 12 for Cora. `HAVING` filters the groups after counting. We divide by `4.0`, not `4`, because dividing two whole numbers in PostgreSQL drops the decimals.

**Trap: averaging the weekly counts.** Many people first count per client and week, then take `AVG` of those counts:

```sql
SELECT client_id, AVG(n)
FROM (SELECT client_id, COUNT(*) AS n,
        date_trunc('week', login_date) AS wk
      FROM logins GROUP BY client_id, wk) AS weekly
GROUP BY client_id;   -- Bolt: 8
```

A week without logins has no rows, so it produces no group. `AVG` sees only 9 and 7 and reports 8 for Bolt. The true average is 16 / 4 = 4. Ask the interviewer: "Do quiet weeks count as zero?"

**Listed in public interview-prep sources:** Capgemini; data engineer, data analyst roles. Sources: [datalemur.com](https://datalemur.com/blog/capgemini-sql-interview-questions).

> I count each client's logins in the period and divide by the number of weeks in the period, not by the weeks that have rows, so quiet weeks count as zero.
