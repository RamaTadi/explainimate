**Problem.** Each row is one sold item. Return one row per city **and** day, with the items collected in a list.

| city | day | item |
|---|---|---|
| Pune | Mon | tea |
| Delhi | Mon | rice |
| Pune | Mon | milk |
| Pune | Tue | tea |
| Delhi | Mon | tea |
| Delhi | *missing* | salt |

`orders` is a pandas **DataFrame**, a table with named columns.

```python
import pandas as pd

orders = pd.DataFrame({
    "city": ["Pune", "Delhi", "Pune", "Pune", "Delhi", "Delhi"],
    "day":  ["Mon", "Mon", "Mon", "Tue", "Mon", None],
    "item": ["tea", "rice", "milk", "tea", "tea", "salt"],
})

baskets = (orders
    .groupby(["city", "day"])
    ["item"]
    .agg(list)
    .reset_index())

print(baskets)
```

```text
    city  day         item
0  Delhi  Mon  [rice, tea]
1   Pune  Mon  [tea, milk]
2   Pune  Tue        [tea]
```

**The idea.** `groupby(["city", "day"])` puts rows into the same group when **both** values match. `["item"]` picks the column to collect. `agg` (short for aggregate) turns each group into one value; the function given here is `list`, so that value is a list of the group's items. Items keep the order they had in the table.

The groups' keys end up as row labels, called the **index**. `reset_index()` turns them back into normal columns.

**Trap: rows with a missing key disappear.** The salt was sold on an unknown day, and it is not in the result. By default `groupby` drops rows whose key is missing, without a warning. Keep them with:

```text
.groupby(["city", "day"], dropna=False)
```

This adds the row `Delhi, NaN, [salt]`, right after Delhi Mon. `NaN` marks a missing value.

**Variant.** `.agg(set)` instead of `list` keeps each item once per group, but a set has no fixed order.

> "I group by both columns, select the third and aggregate with list, then reset the index. I also check for missing keys, because groupby drops those rows unless I pass dropna=False."
