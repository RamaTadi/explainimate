`ORDER BY` sorts the rows of a query result. Without it, SQL **promises no order at all**.

Why care: "is row order guaranteed without ORDER BY?" is a favourite interview question. The answer is no, and code that assumes otherwise breaks quietly.

```sql
-- employees(name, dept, salary)
SELECT name, dept, salary
FROM employees
ORDER BY dept, salary DESC;
-- Finn  HR     52000
-- Dana  HR     48000
-- Eli   IT     70000
-- Ben   IT     61000
-- Asha  Sales  52000
-- Chen  Sales  45000
```

**No order unless you ask.** A table is a set of rows, not a list. Without ORDER BY, the database returns rows in whatever order is easiest for it. That often looks like the order they were inserted, but it can change when data grows or the database picks a different way to run the query.

**Direction.** `ORDER BY salary` sorts **ascending** (ASC, smallest first) by default. Text sorts alphabetically. Add **DESC** (descending) to get largest first. Each direction word applies only to the column right before it: in `ORDER BY dept, salary DESC`, dept is still ascending.

**Several columns.** The second column only matters **when the first one ties**. Above, rows are grouped by dept, and inside each dept the salary goes from high to low.

**Ties.** If two rows have the same value in every sort column, such as two people both earning 52000 in `ORDER BY salary`, their order is not defined. They may swap between runs. When you need a stable order, for example for paging through results, add a column that is unique, such as `id`, as the last tiebreaker.

> "Without ORDER BY, row order is not guaranteed, even if it looks stable. ORDER BY sorts ascending by default, DESC flips a single column, and later columns only break ties, so I add a unique column when I need a fully stable order."
