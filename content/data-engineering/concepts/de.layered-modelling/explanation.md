**Layered modelling** splits the SQL models of a warehouse project into three layers, each with one job: **staging**, **intermediate** and **marts**. Data flows in one direction, and each layer reads only from the layer before it.

Why care: "How do you structure a warehouse project?" is a common interview question, and layers are what keep a project with hundreds of models maintainable.

**Staging: one clean copy per source table.** Each raw table gets exactly one staging model. It renames cryptic columns, casts types and converts units. No joins, no business rules.

```sql
-- stg_payments.sql
select pay_id            as payment_id,
       o_id              as order_id,
       amt_cents / 100.0 as amount
from {{ source('shop', 'payments') }}
```

`source()` points at a raw table, and only staging models use it.

**Intermediate: joins and reshaping.** These models combine staging models into reusable building blocks, for example `int_orders`, which joins orders with their payments through `ref('stg_orders')` and `ref('stg_payments')`. Dashboards usually do not read them directly.

**Marts: business-facing tables.** Marts are built for one business area, usually as **facts and dimensions** in a star schema: `fct_orders` and `dim_customers`. Dashboards and analysts read only this layer.

**Why the layers pay off.** Suppose the source renames `amt_cents` to `amount_cents`. Only `stg_payments` reads that column, so you edit one file and every model downstream keeps working. Without staging, the raw column name would be copied into ten marts, and you would hunt for every copy. Logic is also written once: "amount in currency" lives in staging, not in every report.

**Link to medallion layers.** Raw sources are bronze, staging and intermediate are silver, marts are gold. The names differ; the idea of a clear contract per layer is the same.

**Rule of thumb:** marts never read raw tables, and staging never joins.

> Staging makes one clean 1:1 copy of each source, intermediate joins and reshapes, marts hold the facts and dimensions people query. Each layer reads only the one before, so a source change is fixed in one staging model.
