**Problem.** Add up purchases per month. Then show, for each month, the average of that month and the two months before it.

| date | amount |
|---|---|
| 2024-01-05 | 100 |
| 2024-01-20 | 50 |
| 2024-02-10 | 90 |
| 2024-03-03 | 40 |
| 2024-03-25 | 80 |
| 2024-04-14 | 60 |
| 2024-05-09 | 30 |

`sales` is a pandas **DataFrame**, a table with named columns, and `date` holds real dates.

```python
month = sales["date"].dt.to_period("M")
monthly = sales.groupby(month)["amount"].sum()
rolling = monthly.rolling(3).mean()

print(pd.DataFrame({"total": monthly, "avg_3m": rolling}))
```

```text
         total  avg_3m
date                  
2024-01    150     NaN
2024-02     90     NaN
2024-03    120   120.0
2024-04     60    90.0
2024-05     30    70.0
```

**The idea.** `to_period("M")` turns each date into its month, so 5 January and 20 January both become `2024-01`. Grouping by that month and summing leaves one row per month.

`rolling(3)` then slides a **window** of three rows down the totals, and `mean()` averages what is inside. The first two months have fewer than three rows behind them, so they get `NaN`, the marker for a missing number.

An average like this smooths out single good or bad months, so the trend is easier to see.

**Trap: a month with no sales.** `rolling(3)` counts **rows**, not months. If nothing was sold in February, there is no February row, and April's window silently becomes January, March and April. Add the missing month with a total of 0 before rolling.

**Ask about the first months.** `rolling(3, min_periods=1)` averages whatever is there instead of returning `NaN`.

**Listed in public interview-prep sources:** Amazon; data scientist, data analyst roles. Sources: [stratascratch.com](https://stratascratch.com/blog/python-coding-interview-questions).

> "I sum per month first, then take rolling(3).mean(). The first two months are empty, and I fill in months without sales first, because the window counts rows, not calendar months."
