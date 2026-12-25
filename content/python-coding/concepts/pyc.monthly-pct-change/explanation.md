**Problem.** Add up the transactions per month. Then show how many percent each month went up or down compared with the month before.

| date | amount |
|---|---|
| 2024-01-08 | 120 |
| 2024-01-25 | 80 |
| 2024-02-14 | 250 |
| 2024-03-05 | 150 |
| 2024-03-19 | 50 |
| 2024-04-10 | 300 |

`tx` is a pandas **DataFrame**, a table with named columns, and `date` holds real dates.

```python
month = tx["date"].dt.to_period("M")
totals = tx.groupby(month)["amount"].sum()
change = totals.pct_change() * 100

print(pd.DataFrame({"total": totals, "change_%": change}))
```

```text
         total  change_%
date                    
2024-01    200       NaN
2024-02    250      25.0
2024-03    200     -20.0
2024-04    300      50.0
```

**The idea.** First make one total per month. Then `pct_change()` compares each row with the **row above**: (new − old) / old. It returns a fraction such as 0.25, so multiply by 100 to get percent. January has no row above, so it gets `NaN`, the marker for a missing number.

The old value is what you divide by. That is why +25% and then −20% brings you back to 200: the first is a quarter of 200, the second a fifth of 250.

**Trap: rows in the wrong order.** `pct_change` does not know about months, only about the row above. If you group by month **names**, pandas sorts them alphabetically: Apr, Feb, Jan, Mar. February is then compared with April, and every number is wrong. Group by `to_period("M")`, which sorts by time.

A month without transactions causes the same problem: its row is missing, so the next month is compared with an older one.

> "I sum per month with a real month period, so the rows are in time order, then use pct_change times 100. The first month is empty because it has nothing to compare with."
