**Problem.** Show the total sales of each category and its percentage of all sales, largest first.

| category | amount |
|---|---|
| Toys | 30 |
| Books | 30 |
| Games | 70 |
| Toys | 20 |
| Games | 50 |

Expected output:

| category | sales | pct |
|---|---|---|
| Games | 120 | 60.0 |
| Toys | 50 | 25.0 |
| Books | 30 | 15.0 |

**Solution**

```sql
SELECT category,
  SUM(amount) AS sales,
  ROUND(100.0 * SUM(amount)
    / SUM(SUM(amount)) OVER (), 1) AS pct
FROM sales
GROUP BY category
ORDER BY sales DESC;
```

**The idea.** A percentage needs two numbers in the same row: the category's total and the total of everything. `GROUP BY` gives the first one, but then each row knows only its own group.

`SUM(SUM(amount)) OVER ()` gives the second one. Read it from the inside out:

1. The inner `SUM(amount)` is the total of one category: 120, 50, 30.
2. The outer `SUM(...) OVER ()` is a **window function**: it adds up those rows without merging them. The empty brackets mean "use all rows". Every row gets 200.

This works because window functions run after `GROUP BY`.

**Trap: whole-number division.** In many databases, dividing two whole numbers throws away the part after the point, so 120 / 200 becomes 0. Multiplying by `100.0` first makes it a decimal calculation.

**Another way.** Use a subquery for the grand total: `100.0 * SUM(amount) / (SELECT SUM(amount) FROM sales)`. It gives the same result, but any `WHERE` filter must then be written in both places.

Rounded percentages may add up to 99.9 or 100.1. That is normal.

> I sum per category, then divide by SUM(SUM(amount)) OVER (), the grand total repeated on every row, and multiply by 100.0 to avoid whole-number division.
