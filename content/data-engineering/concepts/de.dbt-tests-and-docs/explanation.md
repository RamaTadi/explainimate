dbt keeps three things next to your SQL models: **sources** (the raw inputs), **tests** (rules the data must follow) and **docs** (descriptions). All three live in a small YAML file, a plain-text settings format of `name: value` lines.

Why care: "How do you test data in dbt?" is a common fresher question.

**Sources.** Raw tables are loaded by other tools, not built by dbt. You declare them once and point at them with `source()`, just as `ref()` points at a model:

```sql
select order_id, status, amount
from {{ source('shop', 'orders') }}
```

Now the raw table is part of the dependency graph and can be tested too.

**Tests.** For each model you list columns and the rules they must pass:

```yaml
models:
  - name: stg_orders
    description: "One row per order"
    columns:
      - name: order_id
        tests: [unique, not_null]
      - name: status
        tests:
          - accepted_values: {values: [placed, shipped]}
```

The built-in tests are `unique`, `not_null`, `accepted_values` (only values from a list) and `relationships` (every value exists in another model). You can also write your own as a SQL file.

**How a test works.** Each test compiles to a query that **returns the bad rows**. `unique` on `order_id` becomes:

```sql
select order_id, count(*) from analytics.stg_orders
group by order_id having count(*) > 1
```

Zero rows means pass. Any rows means fail.

**When a test fails.** `dbt build` walks the graph and runs each model, **then its tests**, before moving on. If `order_id 7` appears twice, the `unique` test fails and every model downstream of `stg_orders` is **skipped**. Bad data stops at the model where it was caught instead of reaching dashboards. Less critical rules can be set to warn instead of fail.

**Docs.** The `description` lines are not just comments. `dbt docs generate` builds a documentation website: every model, its columns, their descriptions and tests, and a **lineage graph** showing what each model is built from.

> In dbt, sources declare raw inputs, and tests such as unique, not_null, accepted_values and relationships are declared in YAML. Each test is a query returning the failing rows; `dbt build` runs a model then its tests and skips everything downstream when one fails. Descriptions generate a docs site with lineage.
