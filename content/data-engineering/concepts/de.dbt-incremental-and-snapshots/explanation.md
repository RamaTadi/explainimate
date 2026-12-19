dbt has two tools for tables that change over time. An **incremental model** keeps a table up to date by processing only new or changed rows. A **snapshot** keeps the **history** of a table whose rows get overwritten, as an SCD Type 2 (slowly changing dimension, Type 2) table.

Why care: "How do dbt snapshots implement SCD2?" and "When is a model incremental?" are common mid-level questions.

**Incremental: only the new rows.** The first run builds the whole table. Later runs add a filter:

```sql
{{ config(materialized='incremental', unique_key='order_id') }}
select * from {{ ref('stg_orders') }}
{% if is_incremental() %}
  where updated_at > (select max(updated_at) from {{ this }})
{% endif %}
```

`{{ this }}` is the model's own existing table. If it already holds rows up to June 4, the run reads only rows updated after that. With a `unique_key`, a row whose key already exists is **updated**, the rest are **inserted**. On a big fact table this saves most of the work. If the logic changes, a **full refresh** rebuilds it from scratch.

But the table holds only the **latest** state: when order 2 becomes refunded, its old status is gone.

**Snapshot: every version.** A snapshot watches a source table, such as customers, whose rows get overwritten:

```sql
{% snapshot customers_snapshot %}
{{ config(unique_key='customer_id', strategy='timestamp',
          updated_at='updated_at') }}
select * from {{ source('crm', 'customers') }}
{% endsnapshot %}
```

On each run it compares every source row with the current version it stored. If `updated_at` changed, it **closes** the old version by setting `dbt_valid_to`, and **inserts** a new version with `dbt_valid_from` set and `dbt_valid_to` empty. An empty `dbt_valid_to` marks the current row. That is SCD Type 2, done for you.

**Rules of thumb.**
- Use incremental models to make large tables cheap; use snapshots to keep history.
- Snapshot sources early: history you never captured cannot be rebuilt.
- A snapshot sees only the state at each run. Two changes between runs appear as one.

> An incremental model filters with is_incremental() to process only rows newer than its own table and merges them by unique_key, keeping the latest state. A snapshot compares a source with its last copy and closes and inserts versions, building an SCD Type 2 history.
