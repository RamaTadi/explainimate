A dbt **model** is one `SELECT` statement in one `.sql` file. dbt builds it into one table or view in the warehouse, named after the file. Models build on each other, and `ref()` is how one model points at another.

Why care: "What is a dbt model?" and "What does `ref()` do?" are the two most common dbt questions.

**A project.** Four models, each a file:

- `stg_orders` and `stg_customers` clean the raw tables;
- `daily_revenue` sums `stg_orders` by day;
- `customer_orders` joins the two staging models.

**Pointing at another model.** Instead of a table name, you write `ref()` inside `{{ }}`, the markers dbt fills in before it sends SQL to the warehouse:

```sql
-- models/customer_orders.sql
select c.name, count(*) as orders
from {{ ref('stg_orders') }} as o
join {{ ref('stg_customers') }} as c
  on o.customer_id = c.id
group by c.name
```

**What `ref()` does: two jobs.**

1. **Swaps in the real name.** When compiling, dbt replaces `{{ ref('stg_orders') }}` with the actual table, such as `analytics.stg_orders` in production, or `dev_ana.stg_orders` when Ana runs it in her own development schema. Same code, right table, every environment.
2. **Records a dependency.** dbt notes that `customer_orders` needs `stg_orders` and `stg_customers`.

**The graph.** Collecting every `ref()` in the project gives a **DAG** (directed acyclic graph: boxes joined by one-way arrows, with no loops). `dbt run` follows it:

- first the models that ref nothing: both staging models, in parallel;
- then `daily_revenue` and `customer_orders`, once their inputs are built.

Nobody writes the run order down. It comes from the `ref()` calls.

**Why not just type `analytics.stg_orders`?** Then dbt cannot see the dependency. It might build `customer_orders` before `stg_orders` is refreshed, so it reads yesterday's data, and the name won't switch between dev and production. Raw tables loaded by other tools get the same treatment through `source()`, covered with tests.

> A model is one SELECT file that dbt builds into a table or view. `ref('model')` compiles to that model's real table name for the current environment and records a dependency; all the refs form a DAG that dbt runs in order, independent models in parallel. Hardcoding table names loses both.
