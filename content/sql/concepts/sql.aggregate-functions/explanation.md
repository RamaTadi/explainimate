An **aggregate function** reads many rows and returns **one** value. SQL has five you will use every day: `COUNT`, `SUM`, `AVG`, `MIN` and `MAX`.

Why care: almost every report question, such as "how many orders?", "total revenue?" or "highest salary?", is an aggregate. Interviewers often open with "list the aggregate functions" and then ask how they differ from ordinary functions.

```sql
-- employees: 5 rows, salaries 3000, 4000, 5000, 6000, 2000
SELECT COUNT(*), SUM(salary), AVG(salary),
       MIN(salary), MAX(salary)
FROM employees;
-- count | sum   | avg  | min  | max
-- 5     | 20000 | 4000 | 2000 | 6000   (one row)
```

What each one does:

- `COUNT(*)` counts the rows.
- `SUM(salary)` adds the values.
- `AVG(salary)` is the sum divided by how many values there are.
- `MIN` and `MAX` pick the smallest and largest. They also work on text (alphabetical order) and dates (earliest, latest).

**How it works.** The database feeds the whole column into the function, value by value, and the function keeps a running result: a total, a count, the smallest so far. When the rows run out, one number comes out. Putting several aggregates in one `SELECT` still gives one row; each just adds a column to it.

Compare a **scalar function** such as `UPPER(name)`. It works on one row at a time, so five rows in means five rows out. Aggregate: many rows to one value. Scalar: one row to one value.

That difference explains a classic error. `SELECT name, MAX(salary) FROM employees;` asks for five names and one maximum in the same row. The database cannot pick which name to show, so PostgreSQL rejects the query. Splitting rows into groups first, with `GROUP BY`, is the next lesson.

> An aggregate function (COUNT, SUM, AVG, MIN, MAX) collapses many rows into one value, while a scalar function returns one value per row. Without GROUP BY, an aggregate query returns a single row for the whole table.
