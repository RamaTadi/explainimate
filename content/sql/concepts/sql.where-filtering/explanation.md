`WHERE` filters rows: it tests a **condition** against each row and keeps only the rows where the condition is **true**. A condition is a test like `dept = 'Sales'` that is true or false for one row.

Why care: almost every real query filters. Interviewers start with "what does WHERE do?" and then check that you can combine tests correctly.

```sql
-- employees(id, name, dept, salary)
-- 1 Asha Sales 52000 · 2 Ben IT 61000 · 3 Chen Sales 45000
-- 4 Dana HR 48000   · 5 Eli IT 70000
SELECT name, salary
FROM employees
WHERE dept = 'Sales';
-- Asha  52000
-- Chen  45000
```

**What happens.** The database checks the condition on every row, one at a time. Asha's dept is Sales, so the test is true and her row passes. Ben's is IT, so it is false and his row is left out. Only passing rows reach the result. The table itself is not changed.

Notice that `dept` is not in the output. WHERE can test **any column** of the table, even one SELECT does not show. **WHERE picks rows; SELECT picks columns.**

**Combining tests.**
- `AND`: a row must pass **both** tests. `WHERE dept = 'Sales' AND salary > 50000` keeps only Asha.
- `OR`: a row must pass **at least one**. `WHERE dept = 'Sales' OR dept = 'HR'` keeps Asha, Chen and Dana.
- `NOT`: flips a test. `WHERE NOT dept = 'Sales'` keeps Ben, Dana and Eli.

Text values go in single quotes (`'Sales'`); numbers do not. When you mix AND with OR in one condition, add parentheses to make the order clear: the next lesson shows why.

> "WHERE evaluates its condition for each row and keeps only the rows where it is true. It filters rows before SELECT picks the columns, so it can test columns that are not in the output. AND, OR and NOT combine tests."
