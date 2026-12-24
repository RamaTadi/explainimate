**Problem.** Turn the quarters from rows into columns: one row per product, one column per quarter, and 0 when nothing was sold.

| product | qtr | amount |
|---|---|---|
| Tea | Q1 | 10 |
| Mug | Q1 | 30 |
| Tea | Q2 | 20 |
| Tea | Q1 | 5 |
| Mug | Q3 | 40 |
| Tea | Q3 | 25 |

Expected output:

| product | q1 | q2 | q3 |
|---|---|---|---|
| Mug | 30 | 0 | 40 |
| Tea | 15 | 20 | 25 |

**Solution**

```sql
SELECT product,
  SUM(CASE WHEN qtr = 'Q1' THEN amount ELSE 0 END) AS q1,
  SUM(CASE WHEN qtr = 'Q2' THEN amount ELSE 0 END) AS q2,
  SUM(CASE WHEN qtr = 'Q3' THEN amount ELSE 0 END) AS q3
FROM sales
GROUP BY product
ORDER BY product;
```

**The idea.** Turning row values into columns is called a **pivot**. `CASE` is an if-then-else for one row: if the quarter is Q1, give the amount, otherwise give 0. Adding these values with `SUM` gives the Q1 total only. We write one such line per quarter, and `GROUP BY product` makes one row per product.

The columns are fixed when you write the query. A new quarter needs a new line.

**Trap: adding `qtr` to `GROUP BY`.** Then every product and quarter pair becomes its own row. You get five rows full of zeros instead of two. Group only by what each output row stands for.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [geeksforgeeks.org](https://www.geeksforgeeks.org/sql/sql-interview-questions/), [dev.to](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk), [internshala.com](https://internshala.com/blog/sql-coding-interview-questions/), [datacamp.com](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners).

> I write one SUM of a CASE per output column, so each column adds only its own quarter, and group by the thing that should be one row.
