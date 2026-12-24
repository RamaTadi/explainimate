**Problem.** For each Friday in the first quarter (January to March), return the average amount per order and the week number.

| order_date | weekday | amount |
|---|---|---|
| 2024-01-05 | Friday | 40 |
| 2024-01-05 | Friday | 60 |
| 2024-01-10 | Wednesday | 90 |
| 2024-01-12 | Friday | 30 |
| 2024-01-12 | Friday | 50 |
| 2024-04-05 | Friday | 70 |

The real table has only `order_date` and `amount`; the weekday is shown here to help you. `orders` is a pandas **DataFrame**, a table with named columns.

```python
orders["order_date"] = pd.to_datetime(orders["order_date"])

d = orders["order_date"].dt
fri = orders[(d.quarter == 1) & (d.dayofweek == 4)]
week = fri["order_date"].dt.isocalendar().week
result = fri.assign(week=week).groupby(
    ["order_date", "week"], as_index=False
)["amount"].mean()

print(result.to_string(index=False))
```

```text
order_date  week  amount
2024-01-05     1    50.0
2024-01-12     2    40.0
```

**The idea.** `to_datetime` turns text into real dates. After that, `.dt` can read parts of every date in the column: the quarter, the weekday, the week number.

Keep a row only if **both** tests are true: quarter 1 and Friday. `&` means "and", and each test needs its own brackets. Then put rows with the same date together and take the **mean** (average) of their amounts.

**Trap: Friday is 4, not 5.** pandas counts weekdays from Monday = 0. With `== 5` you get Saturdays, and no error tells you so. `d.day_name() == "Friday"` says the same thing in a form that is hard to get wrong.

**Ask about the week number.** `isocalendar()` uses the international rule: weeks start on Monday, and the first days of January can still belong to the last week of the old year.

**Listed in public interview-prep sources:** IBM; data engineer, data analyst roles. Sources: [blog.devgenius.io](https://blog.devgenius.io/pyspark-interview-questions-652d5cd32bd3).

> "I filter to quarter one and Fridays with the .dt parts of the date, remembering that Monday is 0, then group by date and take the mean amount. Before that I make sure the column holds real dates, not text."
