**Problem.** Given temperature readings with dates, return the average per calendar month. A month without readings must still show up.

| date | temp |
|---|---|
| 2024-01-05 | 4 |
| 2024-01-20 | 6 |
| 2024-02-10 | 7 |
| 2024-02-24 | 11 |
| 2024-04-03 | 14 |
| 2024-04-18 | 18 |

`df` is a pandas **DataFrame**, a table with named columns.

```python
df["date"] = pd.to_datetime(df["date"])
by_date = df.set_index("date")["temp"]
monthly = by_date.resample("MS").mean()

print(monthly)
```

```text
date
2024-01-01     5.0
2024-02-01     9.0
2024-03-01     NaN
2024-04-01    16.0
Freq: MS, Name: temp, dtype: float64
```

**The idea.** A **time series** is a list of values, each with a date. **Resampling** means changing how often there is a value, here from single days to months. `resample` works like `groupby`, but the groups are equal stretches of the calendar.

It needs real dates as row labels. So `to_datetime` turns the text into dates, and `set_index` makes them the labels (the **index**). `"MS"` stands for **month start**: one group per month, named after its first day. `mean()` then averages each group.

**Trap: the empty month.** March has no readings. `resample` keeps the month and shows `NaN`, the marker for a missing number. Grouping by month with `groupby` would return only three rows, and a chart would run from February to April as if March did not exist.

Do not replace this `NaN` with 0. Nothing was measured, which is different from zero degrees. Leave it, or estimate it with `monthly.interpolate()`, which draws a straight line between the neighbours (12.5 here), and say so.

> "I convert the column to real dates, set it as the index, then resample by month and take the mean. Empty months stay visible as NaN, and I decide on purpose how to treat them."
