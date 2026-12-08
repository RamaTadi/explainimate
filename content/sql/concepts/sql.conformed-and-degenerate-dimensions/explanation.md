Three names for three ways a dimension can sit in a warehouse: **shared** by several fact tables, **kept inside** a fact table, or **bundled** from leftovers.

**Conformed dimension: one dimension, shared.** The shop has two fact tables: `fact_sales` (one row per item sold) and `fact_returns` (one row per item returned). Both point at the **same** `dim_date` table, with the same keys and the same idea of a month. That shared dimension is **conformed**.

So you can total each fact by month, then line the results up, because "2026-01" means the same thing on both sides.

```sql
WITH s AS (
  SELECT d.month, SUM(f.amount) AS sales
  FROM fact_sales AS f
  JOIN dim_date AS d ON d.date_key = f.date_key
  GROUP BY d.month
), r AS (
  SELECT d.month, SUM(f.amount) AS returns
  FROM fact_returns AS f
  JOIN dim_date AS d ON d.date_key = f.date_key
  GROUP BY d.month
)
SELECT s.month, s.sales, r.returns
FROM s JOIN r ON r.month = s.month;
-- 2026-01 | 42.50 | 12.50
-- 2026-02 | 53.00 |  8.00
```

If each fact had its own date table, say one using calendar months and the other the company's financial months, the rows would not match. Conformed dimensions are what make separate star schemas add up to **one** warehouse.

**Degenerate dimension: a key with no table.** `fact_sales` stores `order_number`. Date, customer and product already have their own dimensions, so an order has nothing left to describe: a `dim_order` table would hold only the number. So the number stays **in the fact table**, with no dimension table behind it. It is still useful: `COUNT(DISTINCT order_number)` turns 5 item rows into 4 orders.

**Junk dimension: leftovers, bundled.** Small yes/no or few-value flags (payment type, gift wrap) would clutter the fact with columns or create many tiny tables. Instead, put every combination in one small table and give the fact one key to it.

**Judgment.** Build shared dimensions such as date, customer and product **once** and reuse them in every fact. Before adding a dimension table, ask whether it would have any attributes; if not, keep the key in the fact.

> "A conformed dimension is one dimension with the same keys and meaning shared by several facts, so their numbers line up. A degenerate dimension is an identifier like an order number kept in the fact with no table. A junk dimension bundles small flags into one table."
