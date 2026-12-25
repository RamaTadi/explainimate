**Problem.** For each role, what percentage of the **decided** applications was rejected? Decided means hired or rejected. A pending application has no decision yet.

| id | role | status |
|---|---|---|
| 1 | Analyst | rejected |
| 2 | Engineer | hired |
| 3 | Analyst | pending |
| 4 | Engineer | rejected |
| 5 | Analyst | hired |
| 6 | Analyst | rejected |
| 7 | Engineer | pending |

Expected output:

| role | decided | rejected_pct |
|---|---|---|
| Analyst | 3 | 66.7 |
| Engineer | 2 | 50.0 |

**Solution**

```sql
SELECT role,
  COUNT(*) AS decided,
  ROUND(100.0 * SUM(CASE WHEN status = 'rejected'
    THEN 1 ELSE 0 END) / COUNT(*), 1) AS rejected_pct
FROM applications
WHERE status IN ('hired', 'rejected')
GROUP BY role
ORDER BY role;
```

**The idea.** Every rate is one number divided by another, so decide first what each number counts.

- **Bottom number:** all decided applications. `WHERE` removes the pending rows before grouping, so `COUNT(*)` counts only decided ones.
- **Top number:** the rejected ones. `CASE` turns each row into 1 (rejected) or 0 (hired), and `SUM` adds the ones.

For Analyst that is 2 out of 3, or 66.7 percent. Multiplying by `100.0` instead of `100` also avoids whole-number division, which would cut off the decimals.

**Trap: leaving the pending rows in.** Without the `WHERE`, Analyst has 4 rows, and the rate becomes 2 out of 4 = 50 percent. No error appears. The rate just looks lower than it is, and it changes whenever new applications arrive. Always ask the interviewer: "a share **of what**?"

> I keep only decided applications, turn rejected into 1 and everything else into 0, and divide the sum by the count for each role.
