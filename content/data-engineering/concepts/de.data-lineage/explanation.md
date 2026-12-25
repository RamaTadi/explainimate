**Data lineage** is a map of where each table, or each column, comes from and where it goes next: which sources feed it, which jobs transform it and which reports read it.

Why care: without it, two everyday questions take days. "Where does this wrong number come from?" and "If I change this column, what breaks?" Both are common in interviews too.

**The smallest example.** A revenue dashboard reads a table called `fct_revenue`, built by this job:

```sql
INSERT INTO fct_revenue
SELECT o.order_date, SUM(o.amount_cents / 100.0) AS revenue
FROM raw_orders o JOIN raw_payments p ON p.order_id = o.id
GROUP BY o.order_date;
```

From that SQL alone a tool can record: `fct_revenue` **reads** `raw_orders` and `raw_payments`. Do this for every job and you get a graph: boxes are tables, sources and reports; arrows show which one feeds which.

**Two directions.**
- **Upstream** (backward): start at the dashboard and follow the arrows back. The revenue number comes from `fct_revenue`, which comes from `raw_orders` and `raw_payments`, which come from the app database and the payments service. A wrong number is now a short search, not a guess.
- **Downstream** (forward): start at a source and follow the arrows forward. This is **impact analysis**: if the app team renames `amount_cents`, lineage lists `raw_orders`, `fct_revenue`, the revenue dashboard and the finance export as affected. Nothing built only from user data is touched.

**Table level vs column level.** Table-level lineage says which tables feed which. Column-level lineage goes further: dashboard `revenue` comes from `amount_cents` in the orders source. Column level is what tells you a rename of one column breaks one report, not all of them.

**How it is built.** Nobody draws it by hand. Tools read each job's SQL to see what it reads and writes, or the jobs report their inputs and outputs every time they run. Lineage also answers governance questions, such as "where does this email column end up?"

> Data lineage maps where data comes from and where it flows. I use it upstream to find the root cause of a bad number and downstream for impact analysis before a change. It is built automatically from SQL and job runs, ideally at column level.
