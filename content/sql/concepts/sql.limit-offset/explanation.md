`LIMIT` keeps only the first few rows of a result, and `OFFSET` skips some rows before that. Together they cut a **slice** out of a sorted list.

Why care: "get the top 5 rows" is one of the first SQL tasks in interviews, and the usual mistake is forgetting ORDER BY.

```sql
-- employees(name, salary)
SELECT name, salary
FROM employees
ORDER BY salary DESC
LIMIT 3;
-- Eli   70000
-- Ben   61000
-- Finn  55000
```

**How it works.** The database first sorts the rows with ORDER BY, highest salary on top. Then `LIMIT 3` keeps the **first 3** and drops the rest. LIMIT always works on the result **after** sorting: sort first, then cut.

**Always pair it with ORDER BY.** Without ORDER BY, SQL promises no order, so `LIMIT 3` returns some 3 rows, but which 3 is not defined and can change between runs. "Top N" only means something once you say what "top" is.

**OFFSET skips rows.** `LIMIT 3 OFFSET 3` skips the first 3 rows and keeps the next 3. That is page 2 of a list shown 3 at a time; page *n* uses `OFFSET (n - 1) * 3`.

```sql
ORDER BY salary DESC
LIMIT 3 OFFSET 3;
-- Asha  52000
-- Dana  48000
-- Chen  45000
```

Skipped rows still cost work: the database finds and steps over them, so a huge OFFSET deep in a long list gets slow. For stable pages, make the sort unique, for example by adding `id` as a tiebreak.

**Other spellings.** The idea is the same everywhere, only the words change. PostgreSQL, MySQL and SQLite use `LIMIT`. SQL Server writes `SELECT TOP 3 ...`. The SQL standard, also accepted by PostgreSQL, is `FETCH FIRST 3 ROWS ONLY`.

> "LIMIT n keeps the first n rows after sorting and OFFSET skips rows first, so top-N is `ORDER BY ... LIMIT n`. Without ORDER BY the rows are arbitrary. SQL Server uses TOP, the standard uses FETCH FIRST."
