**Problem.** Find the smallest set of best-selling products that together reach at least 80 percent of total sales.

| product | sales |
|---|---|
| Chair | 200 |
| Mug | 20 |
| Lamp | 400 |
| Rug | 80 |
| Desk | 250 |
| Clock | 50 |

Total sales are 1000, so the target is 800. Expected output:

| product | sales | running |
|---|---|---|
| Lamp | 400 | 400 |
| Desk | 250 | 650 |
| Chair | 200 | 850 |

**Solution**

```sql
WITH t AS (
  SELECT product, sales,
    SUM(sales) OVER (
      ORDER BY sales DESC, product) AS running,
    SUM(sales) OVER () AS total
  FROM product_sales)
SELECT product, sales, running FROM t
WHERE running - sales < 0.8 * total
ORDER BY running;
```

**The idea.** Take products from the biggest down and stop once the target is reached. Starting with the biggest means we need as few products as possible.

- `running` adds up sales from the best seller down to this row. `product` settles the order when two products have equal sales.
- `total` uses empty brackets, so every row gets the sum of all rows: 1000.
- `running - sales` is the sum **before** this product. If it is still below 800, we needed this product, so we keep it.

The `WITH` part is a CTE (common table expression), a named query used by the next one. We need it because `WHERE` runs before window functions, so it cannot use `running` in the same query.

**Trap: `WHERE running <= 0.8 * total`.** This looks natural, but it drops the product that crosses the line. Here it keeps only Lamp and Desk: 650, just 65 percent. Chair starts at 650, below the target, and ends at 850, above it. It must be included.

This question is often called *Pareto analysis* or the *80/20 rule*: the observation that a small share of products often brings in most of the sales.

> I sort products by sales, build a running sum, and keep a product if the sum before it is still under 80 percent of the total, so the one that crosses the line is included.
