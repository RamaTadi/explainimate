**Problem.** Show each employee next to the name of their manager. Keep the employee who has no manager.

| id | name | manager_id |
|---|---|---|
| 1 | Ana | NULL |
| 2 | Ben | 1 |
| 3 | Cara | 1 |
| 4 | Dev | 2 |
| 5 | Eli | 2 |

Expected output:

| employee | manager |
|---|---|
| Ana | NULL |
| Ben | Ana |
| Cara | Ana |
| Dev | Ben |
| Eli | Ben |

**Solution**

```sql
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m
  ON e.manager_id = m.id
ORDER BY e.id;
```

**The idea.** Managers are employees too, so their names are in the same table. A **self join** joins a table to itself. We give the table two short names (aliases): `e` for the employee and `m` for the manager. For each row of `e`, the database finds the row of `m` whose `id` equals `e.manager_id`.

`LEFT JOIN` keeps every row of `e`, even when nothing matches. Ana's `manager_id` is NULL (no value), so the manager column shows NULL. To show a word instead, write `COALESCE(m.name, 'No manager')`: `COALESCE` returns its first value that is not NULL.

**Trap: using a plain `JOIN`.** It drops rows without a match, so Ana disappears from the report. There is no error, only four rows instead of five.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dev.to](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk), [medium.com](https://medium.com/@gunjansinghtandon/essential-sql-interview-questions-for-data-engineers-a3691c18f52e), [datacamp.com](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners), [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [geeksforgeeks.org](https://www.geeksforgeeks.org/sql/sql-interview-questions/), [interviewbit.com](https://www.interviewbit.com/sql-interview-questions/).

> I join the employees table to itself, matching each manager_id to an id, and use LEFT JOIN so people without a manager stay in the list.
