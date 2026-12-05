`WHERE`, `GROUP BY` and `HAVING` are three steps that always run **in this order**: filter rows, form groups, filter groups.

Why care: interviewers ask "WHERE vs GROUP BY?" and "can WHERE use an aggregate?" to see whether you know when each step happens. Get the order wrong and your counts are wrong.

```sql
-- employees: Sales has 3 people (salaries 3000, 4000, 2000),
-- IT has 2, HR has 1
SELECT dept, COUNT(*) AS n
FROM employees
WHERE salary >= 3000        -- step 1: remove rows
GROUP BY dept               -- step 2: form groups
HAVING COUNT(*) >= 2;       -- step 3: remove groups
-- Sales | 2
-- IT    | 2
```

**Step 1: WHERE filters rows.** It looks at one row at a time. Fay in Sales earns 2000, so her row is removed **before any grouping**.

**Step 2: GROUP BY forms groups** from the rows that are left. Sales now has only 2 rows, so its count is 2, not 3. Rows removed by `WHERE` are never counted.

**Step 3: HAVING filters groups.** It tests each group's aggregate. Sales and IT have 2 each and pass. HR has 1 and is dropped as a whole group.

**Why WHERE cannot use an aggregate.** When `WHERE` runs, no group exists yet, so there is no `COUNT(*)` to test. PostgreSQL rejects `WHERE COUNT(*) >= 2` with "aggregate functions are not allowed in WHERE". Going the other way, a test on a plain column such as `salary` belongs in `WHERE`: in `HAVING`, `salary` is not a grouping column, so it is rejected there.

**Rule of thumb:** ask "is this condition about one row or about a group?" One row goes in `WHERE`; a group's count, sum or average goes in `HAVING`. `GROUP BY` filters nothing; it decides what a group is. Filtering early with `WHERE` also means less work for the grouping step.

> WHERE removes rows before grouping, GROUP BY forms groups from the rows that remain, and HAVING removes whole groups using their aggregates. WHERE cannot use aggregates because no groups exist when it runs.
