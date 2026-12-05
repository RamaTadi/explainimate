`ROLLUP` and `CUBE` let one `GROUP BY` produce **several levels of totals** at once: the normal group rows, subtotals and a grand total.

Why care: reports almost always want subtotals. Without these you would write one query per level and glue them with `UNION ALL`. "How do you get subtotals and a grand total in one query?" is a common question.

```sql
-- sales: North sold Pens 10, Books 20; South sold Pens 30, Books 40
SELECT region, product, SUM(amount) AS total
FROM sales
GROUP BY ROLLUP (region, product);
-- North | Pens  | 10
-- North | Books | 20
-- North | NULL  | 30    <- North subtotal
-- South | Pens  | 30
-- South | Books | 40
-- South | NULL  | 70    <- South subtotal
-- NULL  | NULL  | 100   <- grand total
```

**How ROLLUP works.** It groups the rows several times, dropping one column at a time **from the right**:

1. by (region, product): the normal 4 rows;
2. by (region): one subtotal per region;
3. by nothing: one grand total.

In the extra rows, the column that was summed over shows **NULL**, which here means "all products" or "all regions". The rows can come back in any order, so add `ORDER BY` if the layout matters.

**CUBE** groups by **every combination** of the columns. For two columns that adds (product) as well, so you also get Pens 40 and Books 60 across all regions: 9 rows in total. Use `ROLLUP` for a hierarchy, such as region then product or year then month. Use `CUBE` when every slice matters.

**GROUPING SETS** is the general form; the other two are shorthand. `ROLLUP (region, product)` means `GROUPING SETS ((region, product), (region), ())`, where `()` is the grand total. Write the list yourself to get exactly the levels you need.

One catch: if the data itself has NULLs, a subtotal's NULL looks the same as a real one. `GROUPING(product)` returns 1 when the NULL means "rolled up", and 0 otherwise.

> ROLLUP adds subtotals and a grand total by grouping at levels from right to left; CUBE adds every combination; both are shorthand for GROUPING SETS. NULL marks the column that was totalled.
