A **star schema** is the most common way to lay out a data warehouse: **one fact table in the centre**, joined directly to **one table per dimension** around it. Drawn as a diagram, it looks like a star.

Why care: "what is a star schema?" is asked in almost every warehouse interview, and most reporting tools expect this shape.

**The shape.** The shop's `fact_sales` sits in the middle, one row per item sold, with its measures and foreign keys. Each key points to exactly one dimension: `dim_date`, `dim_customer`, `dim_product`, and so on. Every dimension is a single table joined straight to the fact.

**The dimensions are wide and denormalized.** Denormalized means facts are deliberately repeated to avoid extra tables. `dim_product` holds everything about a product in one row, even though some values repeat:

```sql
-- dim_product
-- product_key | name     | category | department
--          10 | Tea      | Drinks   | Grocery
--          11 | Mug      | Kitchen  | Home
--          12 | Notebook | Paper    | Office
--          13 | Coffee   | Drinks   | Grocery
```

A normalized design would move category and department into their own tables. The star keeps them inline, because dimension tables are small and change rarely, so the repeated text costs little.

**Every question is one hop away.** To group by any description, join the fact to that one dimension:

```sql
SELECT p.department, SUM(f.amount) AS revenue
FROM fact_sales AS f
JOIN dim_product AS p ON p.product_key = f.product_key
GROUP BY p.department;
-- Grocery 36.00 | Home 22.00 | Office 37.50
```

Revenue by month and city? Join `dim_date` and `dim_customer`, each directly to the fact. The query never walks a chain of tables.

**Why it wins for analytics.**
- **Simple:** analysts and reporting tools write the same pattern every time: fact, plus one join per dimension needed.
- **Fast:** few joins, and each one links the big fact table to a small dimension table.

**What it costs.** Repeated text in the dimensions, and renaming a category means updating every row that holds it. In a warehouse loaded by a pipeline, that is a fair price.

> A star schema has a central fact table joined directly to one denormalized table per dimension. Every query is the fact plus one-hop joins, which is simple and fast; the cost is some repeated text in the small dimension tables.
