`DISTINCT` removes **repeated rows** from a query result and keeps one copy of each.

Why care: "list every department" is a common task, and interviewers then ask how DISTINCT treats several columns and how it differs from GROUP BY.

```sql
-- employees(name, dept, city)
-- Asha Sales Pune · Ben IT Delhi  · Chen Sales Pune
-- Dana HR Delhi   · Eli IT Pune   · Finn Sales Delhi
SELECT dept FROM employees;            -- 6 rows: Sales, IT, Sales, HR, IT, Sales
SELECT DISTINCT dept FROM employees;   -- 3 rows: Sales, IT, HR
```

**What happens.** SELECT first produces one result row per employee, so departments repeat. `DISTINCT` then compares the result rows and drops any row that is an exact copy of one already kept. Like any result without ORDER BY, the order of the rows is not guaranteed.

**It compares the whole row.** With more than one column, DISTINCT looks at the complete combination, not each column on its own:

```sql
SELECT DISTINCT dept, city FROM employees;
-- 5 rows: only the repeat (Sales, Pune) is removed
```

Sales still appears three times in the data, but Sales, Pune and Sales, Delhi are different rows, so both stay. `DISTINCT` goes right after `SELECT` and applies to all the listed columns together.

**DISTINCT vs GROUP BY.** `SELECT dept FROM employees GROUP BY dept` gives the same three rows. The difference is purpose: use DISTINCT when you only want to remove repeats; use GROUP BY (taught later) when you also want a count or a total for each group.

**Use it on purpose.** DISTINCT costs work, because the database must compare rows to find the repeats. And if duplicates appear where none should, something earlier in the query is usually wrong. An experienced engineer finds that cause instead of covering it with DISTINCT.

> "DISTINCT removes duplicate result rows, comparing the whole row across all selected columns. GROUP BY can give the same rows but is meant for aggregates per group. I don't use DISTINCT to hide duplicates that a query bug created."
