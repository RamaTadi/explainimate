**Problem.** For each product and year, show the growth in spend compared with the year before, in percent. The table has one row per product per year.

| product | year | spend |
|---|---|---|
| Desk | 2023 | 200 |
| Desk | 2024 | 250 |
| Desk | 2025 | 300 |
| Lamp | 2024 | 400 |
| Lamp | 2025 | 300 |

Expected output:

| product | year | spend | prev | yoy_pct |
|---|---|---|---|---|
| Desk | 2023 | 200 | NULL | NULL |
| Desk | 2024 | 250 | 200 | 25.0 |
| Desk | 2025 | 300 | 250 | 20.0 |
| Lamp | 2024 | 400 | NULL | NULL |
| Lamp | 2025 | 300 | 400 | -25.0 |

**Solution**

```sql
SELECT product, year, spend, prev,
  ROUND(100.0 * (spend - prev) / prev, 1) AS yoy_pct
FROM (
  SELECT product, year, spend, LAG(spend) OVER (
    PARTITION BY product ORDER BY year) AS prev
  FROM yearly_spend
) AS t
ORDER BY product, year;
```

**The idea.** `LAG(spend)` reads the spend from the row above, inside the same product. Then both numbers are in one row, and growth is the change divided by the old value. The first year of a product has no earlier row, so the result is NULL (no value).

If the table holds single purchases, first sum them per product and year.

**Trap: integer division.** In PostgreSQL, dividing two whole numbers drops the decimals. `(250 - 200) / 200 * 100` gives 0, not 25. Multiplying by `100.0` first keeps the decimals.

**Listed in public interview-prep sources:** Wayfair; data engineer, data scientist, data analyst roles. Sources: [dev.to](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk), [medium.com](https://medium.com/@gunjansinghtandon/essential-sql-interview-questions-for-data-engineers-a3691c18f52e), [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions).

> I use LAG partitioned by product to bring last year's spend into the row, then divide the change by last year's spend, taking care to avoid integer division.
