**Problem.** Find each user and day with both a session (a visit to the site) and an order. Return the number of orders and their total value.

**sessions**

| user | day |
|---|---|
| Ana | 05-01 |
| Ana | 05-01 |
| Ben | 05-01 |
| Cara | 05-02 |

**orders**

| user | day | value |
|---|---|---|
| Ana | 05-01 | 30 |
| Ana | 05-01 | 20 |
| Ben | 05-02 | 45 |
| Cara | 05-02 | 60 |
| Ana | 05-02 | 15 |

Both are pandas **DataFrames**, tables with named columns.

```python
days = sessions[["user", "day"]].drop_duplicates()
same = orders.merge(days, on=["user", "day"])
result = same.groupby(["user", "day"], as_index=False).agg(
    orders=("value", "count"), total=("value", "sum"))

print(result.to_string(index=False))
```

```text
user   day  orders  total
 Ana 05-01       2     50
Cara 05-02       1     60
```

**The idea.** `merge` connects rows of two tables. With `on=["user", "day"]`, two rows match only if **both** values are equal. An order without a match is dropped, so what remains are the orders made on a day with a session. Grouping by user and day then gives one row each, with a count and a sum.

**Trap: several sessions on one day.** Ana has two sessions on 05-01. If you merge with `sessions` directly, each of Ana's orders matches both rows and appears twice: 4 orders worth 100 instead of 2 worth 50. `drop_duplicates()` first keeps one row per user and day.

**If the tables hold full timestamps**, cut them to the day first: `sessions["start"].dt.date`. Otherwise 09:15 and 09:40 never match.

> "I reduce sessions to one row per user and day, inner-merge the orders on both columns, then group to get the count and the sum. Removing duplicates first matters, because repeated sessions would multiply the orders."
