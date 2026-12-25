**dbt** (data build tool) is a tool for the **T** of ELT. In ELT, data is extracted from sources and loaded raw into the warehouse first; dbt then transforms those raw tables into clean ones, using SQL that runs **inside the warehouse**.

Why care: "What is dbt and where does it fit?" is a standard fresher question, and "does dbt load data?" is a common trap. It doesn't.

**What you write.** Each transformation is one `SELECT` statement in its own `.sql` file. dbt calls such a file a **model**:

```sql
-- models/daily_revenue.sql
select order_date, sum(amount) as revenue
from raw.orders
group by order_date
```

There is no `CREATE` and no `INSERT`. You only describe what the result should contain.

**What dbt does.** When you type `dbt run`, dbt **compiles** each model: it wraps your `SELECT` in the statement that saves the result, named after the file:

```sql
create view analytics.daily_revenue as
select order_date, sum(amount) as revenue
from raw.orders
group by order_date
```

Then it sends that SQL text to the warehouse. The **warehouse** does the work: it reads `raw.orders`, computes the totals and saves the result. The rows never pass through dbt. dbt is closer to a compiler plus a runner than to a processing engine.

**What dbt does not do.** It does not extract from source systems and it does not load files. Separate ingestion tools or scripts do the E and the L.

**Why teams use it.** Before dbt, transformations were often SQL scripts run by hand or stored procedures nobody reviewed. dbt treats them like software:

- models are plain files in **version control** (git), with code review and history;
- dbt works out the **run order** from how models depend on each other;
- **tests** and **documentation** live next to the SQL.

Whether a model becomes a view or a table, how models reference each other, and how tests work are the next lessons.

> dbt is the transformation layer of ELT: you write SELECT statements as model files, dbt compiles them into CREATE VIEW or CREATE TABLE statements and runs them in the warehouse, which does the computing. It does not extract or load; it adds version control, dependency order, tests and docs to warehouse SQL.
