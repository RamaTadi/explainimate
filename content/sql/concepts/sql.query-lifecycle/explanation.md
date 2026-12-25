You type a query, press Enter, and rows come back. In between, the database does three jobs, in this order: **parse, plan, execute**.

```sql
SELECT name
FROM customers
WHERE city = 'Pune'
ORDER BY name;
-- Asha
-- Chen
```

**1. Parse: is this valid SQL, and what does it ask for?** The database reads the text and checks the grammar. It turns the query into a **parse tree**: a structured version of the query with one branch per part (the columns, FROM, WHERE, ORDER BY). It also checks that the table and columns exist. Mistakes stop here, before any data is read:

```sql
... ORDR BY name;
-- ERROR:  syntax error at or near "ORDR"
SELECT nme FROM customers ...
-- ERROR:  column "nme" does not exist
```

**2. Plan: what is the cheapest way to get these rows?** SQL says *what* you want, not *how* to get it. The **planner** (also called the optimizer) lists the ways it could produce the same rows: read the whole table, or use an index (a sorted lookup structure) if one exists; for a join, which table to read first. It estimates the cost of each from **statistics**, stored counts such as how many rows a table has and how its values are spread, and picks the cheapest. The result is a **plan**: a tree of steps. `EXPLAIN` shows it:

```
Sort  (Sort Key: name)
  ->  Seq Scan on customers  (Filter: city = 'Pune')
```

A **Seq Scan** (sequential scan) reads every row of the table. It is the cheapest choice here: the table is tiny and there is no index on `city`.

**3. Execute: run the plan.** The **executor** works the tree from the bottom up. The scan reads the 4 customers, the filter keeps the 2 in Pune, the sort orders them, and the rows stream back to you.

**Why it matters.** The logical order (FROM, WHERE, SELECT, ORDER BY) describes what the result means. The plan is how the database actually computes it, and it may differ, for example by using an index to apply WHERE while reading. The same SQL can be fast with one plan and slow with another. That is why the first step with a slow query is to read its plan, not to stare at the SQL.

> "The database parses the text into a tree and checks names, the planner picks the cheapest plan using statistics, and the executor runs that plan and streams rows back. SQL says what; the plan, shown by EXPLAIN, says how."
