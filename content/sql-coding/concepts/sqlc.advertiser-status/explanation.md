**Problem.** Give every advertiser a new status, using yesterday's status and today's payments (one row per payer):

- **NEW**: paid today and was not known before
- **EXISTING**: was active and paid today
- **CHURN**: did not pay today
- **RESURRECT**: had churned, but paid today

`advertiser`:

| name | status |
|---|---|
| Ana | EXISTING |
| Ben | NEW |
| Cara | CHURN |
| Dev | CHURN |

`payments_today`: Ana 50, Cara 30, Eli 20

Expected output:

| name | new_status |
|---|---|
| Ana | EXISTING |
| Ben | CHURN |
| Cara | RESURRECT |
| Dev | CHURN |
| Eli | NEW |

**Solution**

```sql
SELECT COALESCE(a.name, p.name) AS name,
  CASE WHEN p.name IS NULL THEN 'CHURN'
    WHEN a.name IS NULL THEN 'NEW'
    WHEN a.status = 'CHURN' THEN 'RESURRECT'
    ELSE 'EXISTING' END AS new_status
FROM advertiser a
FULL OUTER JOIN payments_today p ON p.name = a.name
ORDER BY name;
```

**The idea.** `FULL OUTER JOIN` keeps every row from both tables and fills the missing side with NULL ("no value"). So a NULL `p.name` means "did not pay today", and a NULL `a.name` means "not known before". `CASE` tests its conditions from top to bottom and uses the first one that is true. `COALESCE` takes the first name that is not NULL.

**Trap: the order of the `WHEN` lines.** Dev had churned and still did not pay. If the test `a.status = 'CHURN'` came first, Dev would be labelled RESURRECT without paying anything. Test "did not pay today" first.

**Listed in public interview-prep sources:** Facebook; data engineer, data scientist, data analyst roles. Sources: [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions).

> I full outer join yesterday's statuses with today's payers and label with CASE, testing for no payment first, then for a new name, then for a churned one.
