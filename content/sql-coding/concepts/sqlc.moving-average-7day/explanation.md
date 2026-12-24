**Problem.** For each product and day, show the average revenue of that day and the six days before it. There is one row per product per day.

Revenue of product A from March 1 to 9: 20, 30, 10, 40, 30, 20, 60, 90, 100. Product B on March 1 and 2: 70, 50.

Expected output (some of the 11 rows):

| product | sale_date | revenue | avg_7d |
|---|---|---|---|
| A | 2026-03-01 | 20 | 20.0 |
| A | 2026-03-07 | 60 | 30.0 |
| A | 2026-03-08 | 90 | 40.0 |
| A | 2026-03-09 | 100 | 50.0 |
| B | 2026-03-02 | 50 | 60.0 |

**Solution**

```sql
SELECT product, sale_date, revenue,
  ROUND(AVG(revenue) OVER (
    PARTITION BY product
    ORDER BY sale_date
    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
  ), 1) AS avg_7d
FROM daily_sales
ORDER BY product, sale_date;
```

**The idea.** A window function calculates over nearby rows but keeps every row. The `ROWS` line chooses which rows: the current one and the 6 before it, so 7 in total. As the current row moves down, one new day enters the window and the oldest day leaves. `PARTITION BY product` stops the window from reaching into another product.

**Trap: the first six days.** On March 3 only three days exist, so the "7-day" average uses three values. Ask whether to show these rows. To hide them, also compute `COUNT(*)` over the same window and keep the rows where it is 7.

**Listed in public interview-prep sources:** Accenture, Cognizant; data engineer, data analyst roles. Sources: [medium.com](https://medium.com/@gunjansinghtandon/essential-sql-interview-questions-for-data-engineers-a3691c18f52e), [interviewquery.com](https://www.interviewquery.com/interview-guides/accenture), [interviewquery.com](https://www.interviewquery.com/interview-guides/cognizant-technology-solutions-data-analyst).

> I use AVG as a window function, partitioned by product and ordered by date, with a frame of the current row and the six rows before it.
