**Problem.** Given an `orders` table, return the three products with the highest **total** revenue in each region. A product can have several orders.

| region | product | revenue |
|---|---|---|
| North | pen | 50 |
| North | mug | 30 |
| North | bag | 40 |
| North | cap | 35 |
| North | mug | 25 |
| South | bag | 60 |
| South | pen | 20 |

`orders` is a pandas **DataFrame**, a table with named columns.

```python
totals = orders.groupby(
    ["region", "product"], as_index=False
)["revenue"].sum()
ranked = totals.sort_values(
    ["region", "revenue"], ascending=[True, False])
top3 = ranked.groupby("region").head(3)

print(top3.to_string(index=False))
```

```text
region product  revenue
 North     mug       55
 North     pen       50
 North     bag       40
 South     bag       60
 South     pen       20
```

**The idea.** Three steps: add up, sort, cut.

1. `groupby` with `sum` turns all orders of one product in one region into a single row. `as_index=False` keeps region and product as normal columns.
2. `sort_values` puts each region's rows together, with the highest total first.
3. `groupby("region").head(3)` keeps the first three rows of **each** region.

South has only two products, so it returns two rows.

**Trap: forgetting to add up first.** Mug has two orders, 30 and 25. Ranked as single orders, both lose to cap with 35, and mug is missing from the answer. But its total of 55 is the highest in the North.

**Ask about ties.** `head(3)` always stops at three rows. If two products share third place, one of them is dropped.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dataquest.io](https://www.dataquest.io/blog/python-interview-questions/).

> "I sum revenue per region and product, sort by region and by revenue from high to low, and take head(3) per region. I also ask how ties should be handled."
