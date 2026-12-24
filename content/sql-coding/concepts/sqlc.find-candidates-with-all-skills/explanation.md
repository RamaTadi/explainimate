**Problem.** Each row says that one candidate has one skill. Find the candidates who have Python, Tableau **and** PostgreSQL.

| candidate_id | skill |
|---|---|
| 1 | Python |
| 2 | Python |
| 1 | Tableau |
| 3 | Tableau |
| 1 | PostgreSQL |
| 2 | Excel |
| 2 | Tableau |

Expected output: `candidate_id` 1.

**Solution**

```sql
SELECT candidate_id
FROM candidates
WHERE skill IN ('Python', 'Tableau', 'PostgreSQL')
GROUP BY candidate_id
HAVING COUNT(DISTINCT skill) = 3;
```

**The idea.** `WHERE ... IN` keeps only rows with a wanted skill. `GROUP BY` puts the rows of each candidate together. `HAVING` is a filter on whole groups: it keeps a candidate only if the group holds 3 different wanted skills. `DISTINCT` makes a skill that is stored twice count once.

Candidate 2 also has three rows, but Excel is removed by `WHERE`, so the count is 2.

**Trap: asking for all skills in one `WHERE`.**

```sql
WHERE skill = 'Python' AND skill = 'Tableau'
-- 0 rows
```

`WHERE` tests one row at a time, and one row holds one skill. It can never be both. "All of these" is a question about a **group** of rows, so it belongs in `HAVING`.

**Listed in public interview-prep sources:** LinkedIn; data engineer, data scientist, data analyst roles. Sources: [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions).

> I filter to the required skills, group by candidate, and keep the groups where the count of distinct skills equals the number of required skills.
