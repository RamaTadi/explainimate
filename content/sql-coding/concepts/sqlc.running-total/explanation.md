**Problem.** Show each order with a *running total*: the sum of every amount from the first date up to this row.

| order_date | store | amount |
|---|---|---|
| 2026-01-03 | North | 30 |
| 2026-01-01 | North | 100 |
| 2026-01-04 | South | 50 |
| 2026-01-02 | South | 20 |
| 2026-01-05 | North | 40 |

Expected output:

| order_date | amount | running_total |
|---|---|---|
| 2026-01-01 | 100 | 100 |
| 2026-01-02 | 20 | 120 |
| 2026-01-03 | 30 | 150 |
| 2026-01-04 | 50 | 200 |
| 2026-01-05 | 40 | 240 |

**Solution**

```sql
SELECT order_date, amount,
  SUM(amount) OVER (
    ORDER BY order_date
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total
FROM orders
ORDER BY order_date;
```

**The idea.** `OVER` makes `SUM` a *window function*: it looks at a set of rows for each row, but does not merge them the way `GROUP BY` does. `ORDER BY` inside `OVER` puts the rows in date order. The `ROWS` line is the *frame*, the rows being added up: from the very first row (`UNBOUNDED PRECEDING`) to this one (`CURRENT ROW`).

**One total per store.** Add `PARTITION BY store` before the inner `ORDER BY`. The sum then starts again for each store: North gives 100, 130, 170 and South gives 20, 70.

**Trap: leaving out the `ROWS` line.** The default frame treats rows with the same date as one step. If two orders of 20 and 30 share a date after a first order of 100, both show 150, instead of 120 and then 150. With `ROWS`, add a unique column such as an order id to the inner `ORDER BY`, so the order of same-date rows is fixed.

**Listed in public interview-prep sources:** Accenture, Walmart (roles: data engineer, data scientist, data analyst). Sources: [Newtum](https://blog.newtum.com/sql-interview-questions-blog), [dev.to](https://dev.to/datadriven/top-12-sql-interview-problems-for-data-engineers-with-answers-4698), [dev.to 2](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk), [Internshala](https://internshala.com/blog/sql-coding-interview-questions/), [DataCamp](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners), [Dataquest](https://www.dataquest.io/blog/sql-interview-questions/), [GeeksforGeeks](https://www.geeksforgeeks.org/sql/sql-interview-questions/), [Hirist](https://www.hirist.com/blog/top-50-sql-interview-questions-and-answers/), [Interview Query](https://www.interviewquery.com/interview-guides/accenture), [Interview Query 2](https://www.interviewquery.com/prep-guides/LTIMindtree-data-engineer).

> I use SUM(amount) OVER (ORDER BY order_date) with a ROWS frame from the first row to the current row, and I add PARTITION BY when each group needs its own total.
