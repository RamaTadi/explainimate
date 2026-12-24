**Problem.** Two contacts are duplicates when the name **and** the city are the same. Delete the extra copies without creating another table. Keep the lowest id of each.

| id | name | city |
|---|---|---|
| 1 | Ana | Pune |
| 2 | Ben | Delhi |
| 3 | Ana | Pune |
| 4 | Ana | Delhi |
| 5 | Ben | Delhi |
| 6 | Ana | Pune |

Rows left afterwards:

| id | name | city |
|---|---|---|
| 1 | Ana | Pune |
| 2 | Ben | Delhi |
| 4 | Ana | Delhi |

**Solution.** First look at the duplicates:

```sql
SELECT name, city, COUNT(*) AS copies
FROM contacts
GROUP BY name, city
HAVING COUNT(*) > 1;
```

Then delete the extra copies:

```sql
DELETE FROM contacts
WHERE id NOT IN (
  SELECT MIN(id)
  FROM contacts
  GROUP BY name, city
);
```

**The idea.** `GROUP BY name, city` puts equal rows into one group. `MIN(id)` picks one row to keep from each group: 1, 2 and 4. The `DELETE` removes every row whose id is not in that list. A row without copies is the only one in its group, so it is always kept.

MySQL does not let a `DELETE` read its own table this way. Wrap the inner query in one more subquery there.

**Trap: grouping by too few columns.** With `GROUP BY name`, all four Anas fall into one group and only id 1 survives. Row 4, the Ana in Delhi, is a different contact and would be lost. Run the inner `SELECT` first, and delete inside a transaction so you can undo it.

**Listed in public interview-prep sources:** data engineer, data analyst roles. Sources: [analyticsindiamag.com](https://analyticsindiamag.com/ai-features/top-10-sql-interview-questions-analytics-aspirants).

> I group by all the columns that define a duplicate, keep the minimum id of each group, and delete every row whose id is not in that list.
