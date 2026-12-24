**Problem.** List everyone who works under Ben (id 2), directly or through other managers. Show the **depth**: 1 for a direct report, 2 for a report of a report, and so on.

| id | name | manager_id |
|---|---|---|
| 1 | Asha | NULL |
| 2 | Ben | 1 |
| 3 | Chen | 1 |
| 4 | Dia | 2 |
| 5 | Eli | 2 |
| 6 | Fay | 4 |
| 7 | Gus | 5 |

Expected output:

| name | depth |
|---|---|
| Dia | 1 |
| Eli | 1 |
| Fay | 2 |
| Gus | 2 |

**Solution**

```sql
WITH RECURSIVE team AS (
  SELECT id, name, 1 AS depth
  FROM employees WHERE manager_id = 2
  UNION ALL
  SELECT e.id, e.name, t.depth + 1
  FROM employees e JOIN team t ON e.manager_id = t.id
)
SELECT name, depth FROM team ORDER BY depth, name;
```

**The idea.** A CTE (common table expression) is a named result inside a query. A **recursive** CTE also reads its own rows. The first `SELECT` finds the direct reports. The second `SELECT` takes the rows found last and looks for *their* reports, adding 1 to the depth. It repeats until a round finds nobody.

**Trap: a circle in the data.** If Ben were recorded as reporting to Gus, each round would find more rows and the query would never stop. Add a limit to the second `SELECT`, such as `WHERE t.depth < 10`.

**Listed in public interview-prep sources:** JPMorgan; data engineer, data scientist, data analyst roles. Sources: [dev.to](https://dev.to/datadriven/top-12-sql-interview-problems-for-data-engineers-with-answers-4698), [dev.to](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk), [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [internshala.com](https://internshala.com/blog/sql-coding-interview-questions/), [datacamp.com](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners), [geeksforgeeks.org](https://www.geeksforgeeks.org/sql/sql-interview-questions/).

> I start with the direct reports, then let a recursive CTE join employees to the rows it just found, adding one to the depth, until no new rows appear.
