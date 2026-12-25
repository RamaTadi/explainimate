**Problem.** Orders arrive as nested JSON (JavaScript Object Notation, a text format for structured data). Loaded into Python, each order is a dictionary holding a customer and a **list** of items. Return one flat row per item.

```python
orders = [
    {"id": 501, "customer": {"name": "Mia"},
     "items": [{"product": "lamp", "qty": 1},
               {"product": "desk", "qty": 2}]},
    {"id": 502, "customer": {"name": "Omar"},
     "items": [{"product": "sofa", "qty": 1}]},
    {"id": 503, "customer": {"name": "Zoe"}, "items": []},
]
```

| id | name | product | qty |
|---|---|---|---|
| 501 | Mia | lamp | 1 |
| 501 | Mia | desk | 2 |
| 502 | Omar | sofa | 1 |

```python
def flatten_orders(orders):
    rows = []
    for order in orders:
        oid = order["id"]
        who = order["customer"]["name"]
        for item in order["items"]:
            row = (oid, who, item["product"], item["qty"])
            rows.append(row)
    return rows

for row in flatten_orders(orders):
    print(row)
```

**The idea.** Use one loop per level of nesting. The outer loop reads what belongs to the whole order: its id and customer name. The inner loop visits the items and builds one row for each. The order fields are **copied onto every row**, because a flat table has no other way to show which order an item came from.

**Trap: orders without items.** Order 503 has an empty list. The inner loop runs zero times, so 503 disappears without any error. If the interviewer wants to keep it, loop over a stand-in item instead:

```python
EMPTY = {"product": None, "qty": None}
# for item in order["items"] or [EMPTY]:
```

An empty list counts as false, so `or` picks `[EMPTY]`, and 503 gets one row with `None` in the item columns.

**Alternative.** In pandas, a library for tables, `pd.json_normalize(orders, "items", ["id", ["customer", "name"]])` does the same job. It drops 503 too.

**Cost.** One step per order and per item: O(orders + items).

> "I loop over the orders, then over each order's items, and copy the order's id and customer name onto every item row. Orders with an empty item list disappear, so I ask whether they should be kept."
