SQL says **what** you want, never **how** to get it. `SELECT name FROM users WHERE email = 'a@x.com'` does not say "use the index" or "read the whole table". Turning that sentence into actual disk reads is **query processing**, and it happens in three stages.

Why care: "How does a database execute a query?" is a common question, and it is what makes `EXPLAIN` output make sense.

**1. Parse and check.** The **parser** builds a **parse tree**: the select list (`name`), the table (`users`), the condition (`email = 'a@x.com'`). Typos fail here. Then every name is checked against the **catalog**, the database's own record of its tables, columns and indexes: does `users` exist, does it have an `email` column?

**2. Optimise.** Many different procedures give the same answer. The **optimiser** lists candidate **plans**, for example:

- **Sequential scan**: read every row of `users`, keep those whose email matches.
- **Index scan**: search the B+ tree index on `email`, then fetch only the matching row.

It estimates each plan's **cost**, mostly how many pages it must read, using **statistics** the database keeps about each table: how many rows it has, how many distinct values a column has. With a million users and a unique email, the index scan needs a handful of page reads and the full scan thousands (illustrative), so the index wins. If the condition matched most of the table, the full scan could be cheaper, and the optimiser would choose it.

**3. Execute.** The **executor** runs the chosen plan, which is a tree of **operators**: here, an index scan feeding a step that keeps only the `name` column. Each operator asks the one below it for its **next row**, does its bit, and passes the row up. Rows **stream** out one at a time.

**Seeing it.** `EXPLAIN` prints the plan the optimiser picked, with its estimated row counts. `EXPLAIN ANALYZE` also runs it and shows the actual counts. A bad estimate, often from stale statistics, means a bad plan.

> A query is parsed into a tree and checked against the catalog, then the optimiser compares candidate plans (full scan, index scan, join orders) using cost estimates from table statistics and picks the cheapest, and the executor runs that plan as a tree of operators that stream rows upward.
