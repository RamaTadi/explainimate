**Problem.** Show total sales per product and region, plus a subtotal per product and one grand total. One sale has no region recorded.

| product | region | amount |
|---|---|---|
| Pen | East | 10 |
| Pen | East | 5 |
| Pen | West | 20 |
| Book | East | 30 |
| Book | West | 40 |
| Book | NULL | 25 |

Expected output:

| product | region | total |
|---|---|---|
| Book | East | 30 |
| Book | West | 40 |
| Book | NULL | 25 |
| Book | All regions | 95 |
| Pen | East | 15 |
| Pen | West | 20 |
| Pen | All regions | 35 |
| All products | All regions | 130 |

**Solution**

```sql
SELECT
  CASE WHEN GROUPING(product) = 1 THEN 'All products'
    ELSE product END AS product,
  CASE WHEN GROUPING(region) = 1 THEN 'All regions'
    ELSE region END AS region,
  SUM(amount) AS total
FROM sales
GROUP BY ROLLUP (product, region)
ORDER BY GROUPING(product), 1, GROUPING(region), 2;
```

**The idea.** `ROLLUP (product, region)` groups the same rows three times, dropping one column from the right each time: by product and region, by product only, then everything together. That gives the detail rows, the subtotals and the grand total.

In a subtotal row, the dropped column is NULL (no value). `GROUPING(region)` returns 1 when `ROLLUP` dropped the region, and 0 otherwise, so `CASE` can write a clear label. In `ORDER BY`, the numbers 1 and 2 mean the first and second output columns. Sorting by `GROUPING` puts each total after its details.

**Trap: labelling with `COALESCE`.** `COALESCE(region, 'All regions')` replaces *every* NULL. The 25 sold without a region would also be called "All regions", so Book would show two such rows, 25 and 95. `GROUPING` tells a missing value from a real subtotal.

> I use GROUP BY ROLLUP for details, subtotals and the grand total in one query, and GROUPING to label the total rows, because a NULL could also be missing data.
