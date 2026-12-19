A dbt model is a `SELECT`. Its **materialization** decides how dbt saves the result in the warehouse. You set it with one line at the top of the model:

```sql
{{ config(materialized='table') }}
select order_id, order_date, amount
from {{ ref('stg_orders') }}
where amount > 0
```

Why care: "Table vs view vs incremental?" is a standard dbt question; the answer is a trade-off between storage, run time and read time.

**View.** dbt runs `create view ... as select ...`. Only the query is stored, no rows. `dbt run` is almost instant, but **every read re-runs the query** on the underlying tables. Good for light logic.

**Table.** dbt runs `create table ... as select ...`: the result rows are stored. Reads are fast. But every `dbt run` **rebuilds the whole table** from scratch, so data is as fresh as the last run. Good for models that dashboards query often.

**Incremental.** A table that, after its first full build, only processes **new rows** on each later run. You add a filter that applies only on those runs; `{{ this }}` means the model's own table:

```sql
{% if is_incremental() %}
  and order_date > (select max(order_date) from {{ this }})
{% endif %}
```

Tonight's run handles one new day instead of years of history. The price: more logic, and late or changed rows can be missed, so teams still rebuild in full now and then.

**Ephemeral.** Nothing is created in the warehouse. dbt pastes the model's SQL into every model that refs it, as a **CTE** (common table expression: a named subquery in a `WITH` clause). Good for small reusable steps.

| | stores | each dbt run | each read |
|---|---|---|---|
| view | query only | instant | re-runs query |
| table | all rows | rebuild all | fast |
| incremental | all rows | new rows only | fast |
| ephemeral | nothing | nothing | inside other models |

**Judgment for interviews:** start with views, switch to a table when reads get slow, and to incremental when rebuilding the table takes too long or costs too much.

> A materialization is how dbt persists a model: a view stores the query and recomputes on read, a table stores rows and is rebuilt each run, incremental adds only new rows to an existing table, and ephemeral is inlined as a CTE into downstream models.
