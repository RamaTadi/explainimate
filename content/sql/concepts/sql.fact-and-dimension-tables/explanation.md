A warehouse splits its data into two kinds of table. A **fact table** records business events, one row per event, holding the **numbers** you measure. **Dimension tables** hold the **descriptions** of those events: who, what, when, where.

Why care: "fact vs dimension table?" is one of the most asked data-warehouse questions, and every warehouse query is built from this split.

**Take a question:** "how much revenue did each product category bring?" Two kinds of words hide in it. *Revenue* is a number to add up. *Category* is a description to group by.

**The fact table holds the numbers.** In the shop's warehouse, `fact_sales` gets one row per item sold:

```sql
-- fact_sales
-- date_key | customer_key | product_key | quantity | amount
-- 20260105 |            1 |          10 |        2 |   8.00
-- 20260105 |            1 |          11 |        1 |  22.00
-- 20260107 |            3 |          12 |        1 |  12.50
-- … one row for every item sold (6 rows here)
```

`quantity` and `amount` are **measures**: the numbers you sum or average. The other columns are **foreign keys**, each pointing at one row of a dimension table. Fact tables are long and narrow, and they grow with every sale.

**Dimension tables hold the context.** `dim_product` has `product_key`, `name` and `category`; `dim_customer` has `name` and `city`; `dim_date` has the day and month. They are short, wide with descriptive text, and change rarely.

**A query joins them.** Filter and group by dimension columns, add up fact measures:

```sql
SELECT p.category, SUM(f.amount) AS revenue
FROM fact_sales AS f
JOIN dim_product AS p ON p.product_key = f.product_key
GROUP BY p.category;
-- Drinks 36.00 | Kitchen 22.00 | Paper 37.50
```

**Rule of thumb:** if you **add it up**, it is a measure in the fact table. If you **filter or group by it**, it is an attribute in a dimension. Keeping descriptions out of the fact table keeps its millions of rows small, and lets one change (a renamed category) happen in one place.

> A fact table stores business events, one row each, with numeric measures and foreign keys. Dimension tables store the descriptive who, what, when and where. Queries join the fact to its dimensions, group by dimension attributes and aggregate the measures.
