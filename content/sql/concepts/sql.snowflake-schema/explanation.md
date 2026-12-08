A **snowflake schema** is a star schema whose dimension tables have been **normalized**: each dimension is split into a chain of smaller tables so every description is stored once. Drawn out, the points of the star branch outwards like a snowflake.

Why care: "star vs snowflake schema?" is one of the most common warehouse interview questions, and the answer is a trade-off you should be able to argue.

**From star to snowflake.** In a star, `dim_product` is one wide table, so "Drinks" and "Grocery" repeat for every drink. A snowflake moves them out:

```sql
-- dim_product:    product_key | name   | category_key
--                          10 | Tea    | 1
--                          13 | Coffee | 1
-- dim_category:   category_key | category | department_key
--                            1 | Drinks   | 1
-- dim_department: department_key | department
--                              1 | Grocery
```

Now "Drinks" and "Grocery" each live in exactly one row. This is the same normalization used in OLTP databases, applied to a dimension.

**The cost: more hops.** In the star, revenue by department was one join. In the snowflake, the query must walk the chain:

```sql
SELECT d.department, SUM(f.amount) AS revenue
FROM fact_sales AS f
JOIN dim_product AS p ON p.product_key = f.product_key
JOIN dim_category AS c ON c.category_key = p.category_key
JOIN dim_department AS d ON d.department_key = c.department_key
GROUP BY d.department;
-- Grocery 36.00 | Home 22.00 | Office 37.50
```

Same answer, three joins instead of one.

**Star vs snowflake.**

| | star | snowflake |
|---|---|---|
| dimensions | one wide table each | chains of small tables |
| repeated text | yes | no |
| joins per question | one per dimension | several |
| queries | simple, usually faster | longer, usually slower |

**Which to choose.** Most warehouses use a **star**. Dimension tables are tiny next to the fact table, so the repeated text costs little, while every report benefits from simple one-hop joins. A snowflake makes sense when a dimension is very large, or when a hierarchy such as geography (city → country → region) is shared by several dimensions and should be kept in one place.

> A snowflake schema normalizes the star's dimensions into chains of tables. It removes repeated text and shrinks dimensions, but adds join hops and complexity, so a star is the usual default and snowflaking is kept for very large or shared hierarchies.
