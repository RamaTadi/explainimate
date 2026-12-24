**Problem.** Two warehouses each send a list of records. A **SKU** (stock keeping unit) is a product code. Return one record per SKU with all quantities added up. A SKU may repeat inside one list.

| list | sku | qty |
|---|---|---|
| A | P1 | 5 |
| A | P2 | 3 |
| A | P1 | 2 |
| B | P2 | 6 |
| B | P3 | 4 |

Expected: P1 → 7, P2 → 9, P3 → 4.

```python
from collections import defaultdict

def merge_stock(list_a, list_b):
    totals = defaultdict(int)
    for row in list_a + list_b:
        totals[row["sku"]] += row["qty"]
    return [{"sku": s, "qty": q}
            for s, q in totals.items()]

list_a = [{"sku": "P1", "qty": 5}, {"sku": "P2", "qty": 3},
          {"sku": "P1", "qty": 2}]
list_b = [{"sku": "P2", "qty": 6}, {"sku": "P3", "qty": 4}]
for row in merge_stock(list_a, list_b):
    print(row)
# {'sku': 'P1', 'qty': 7}
# {'sku': 'P2', 'qty': 9}
# {'sku': 'P3', 'qty': 4}
```

**The idea.** Put the lists one after the other and walk through every record. `totals` holds one running total per SKU. A `defaultdict(int)` starts every new key at 0, so the first time a SKU appears there is already something to add to. At the end, turn each total back into a record.

It does not matter which list a record came from, or whether its SKU repeats: every record is simply added to its SKU's total.

**Trap: turning each list into a dictionary first.** A dictionary holds one value per key, so a repeated key overwrites the earlier value:

```python
list_a = [{"sku": "P1", "qty": 5}, {"sku": "P2", "qty": 3},
          {"sku": "P1", "qty": 2}]
print({r["sku"]: r["qty"] for r in list_a})
# {'P1': 2, 'P2': 3}
```

The 5 for P1 is gone, without any error.

**Cost.** One pass over both lists: O(n + m) time for lists of n and m records. A pair of nested loops that searches list B for every record in A would cost O(n × m), and it would still have to handle repeats.

**Listed in public interview-prep sources:** Amazon; data engineer roles. Sources: [dev.to](https://dev.to/gowthampotureddi/amazon-data-engineering-interview-questions-prep-37nm).

> "I walk through both lists once and add each quantity to a dictionary keyed by SKU, then turn the totals back into records. Repeats are handled for free, and it is O(n + m)."
