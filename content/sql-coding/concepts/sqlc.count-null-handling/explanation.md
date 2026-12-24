**Problem.** `sale_price` is NULL ("no value") while an item is still unsold. Return the number listed, the number sold, the average sale price, and the sold and unsold share.

| id | sale_price |
|---|---|
| 1 | 20 |
| 2 | NULL |
| 3 | 40 |
| 4 | 30 |
| 5 | NULL |

Expected output:

| listed | sold | avg_price | sold_pct | unsold_pct |
|---|---|---|---|---|
| 5 | 3 | 30.00 | 60.0 | 40.0 |

**Solution**

```sql
SELECT COUNT(*) AS listed,
  COUNT(sale_price) AS sold,
  ROUND(AVG(sale_price), 2) AS avg_price,
  ROUND(100.0 * COUNT(sale_price)
    / COUNT(*), 1) AS sold_pct,
  ROUND(100.0 * (COUNT(*) - COUNT(sale_price))
    / COUNT(*), 1) AS unsold_pct
FROM listings;
```

**The idea.**

- `COUNT(*)` counts rows, so it gives all 5 items.
- `COUNT(sale_price)` counts only rows where the price is not NULL, so it gives the 3 sold items.
- `AVG(sale_price)` also skips NULLs. It divides by 3, not by 5: 90 / 3 = 30. That is right here, because an unsold item has no sale price.

The two counts together give the share: 3 of 5 is sold, and the other 2 are unsold.

**Trap: integer division.** In PostgreSQL, dividing two whole numbers drops the fraction. `COUNT(sale_price) / COUNT(*)` is 3 / 5, which gives 0, and multiplying by 100 afterwards still gives 0. Start with `100.0` so the calculation keeps its decimals.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [dev.to](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk).

> COUNT(*) counts every row, while COUNT(column) and AVG(column) skip NULLs, so the sold share is COUNT(sale_price) divided by COUNT(*).
