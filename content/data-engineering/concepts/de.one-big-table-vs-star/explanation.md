A **one big table** (OBT) is a wide, flat table that already contains the joins: every fact row carries all the dimension attributes a query needs. A **star schema** keeps those attributes in separate dimension tables and joins them at query time.

Why care: "Why denormalise for analytics?" is a common mid-level question. **Denormalising** means storing the same value in many rows on purpose, to avoid joins.

**The same question, two designs.** Revenue per region and category:

```sql
-- star schema: join at query time
select c.region, p.category, sum(f.amount)
from fct_sales f
join dim_customer c on f.customer_key = c.customer_key
join dim_product  p on f.product_key  = p.product_key
group by 1, 2;

-- one big table: the joins were done once, when it was built
select region, category, sum(amount)
from obt_sales group by 1, 2;
```

**Why the wide table is cheap to read.** Warehouses store data by column. A query reads only the columns it names, so 40 unused columns cost almost nothing. The region `West` repeated on a million rows compresses very well too. With no joins, queries are simpler for analysts and BI (business intelligence) tools, and often faster.

**What you give up.**
- **Updates are expensive.** If a customer's region is corrected, the star changes one dimension row. The wide table must rewrite every sale that customer ever made.
- **One table per question.** A wide table is shaped for a set of dashboards; new questions often need another one.
- **Copies drift.** If the wide table is not rebuilt when a dimension changes, two reports disagree.

**The usual answer: both.** Keep the star schema in the marts layer as the **source of truth**, and build wide tables from it for the busiest dashboards, rebuilt on every run. The star stays easy to update; the dashboards stay fast and simple.

> A one big table pre-joins facts with their dimension attributes, so queries need no joins and columnar storage keeps the width cheap. The cost is repeated values that are expensive to update, so keep the star as the source of truth and build wide tables from it.
