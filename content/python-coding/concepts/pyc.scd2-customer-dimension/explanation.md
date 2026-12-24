**Problem.** The table `dim` keeps one row per **version** of a customer. This is called SCD Type 2 (slowly changing dimension, type 2). Apply today's list `new`, dated 2026-03-01.

`new`: 1 Pune (same), 2 Goa (was Delhi), 4 Kochi (new customer). Expected result:

| id | city | valid_from | valid_to | is_current |
|---|---|---|---|---|
| 1 | Pune | 2025-01-01 | 9999-12-31 | True |
| 2 | Delhi | 2025-01-01 | **2026-03-01** | **False** |
| 3 | Agra | 2025-01-01 | 9999-12-31 | True |
| **2** | **Goa** | 2026-03-01 | 9999-12-31 | True |
| **4** | **Kochi** | 2026-03-01 | 9999-12-31 | True |

```python
import pandas as pd
OPEN = "9999-12-31"       # "no end yet"

def scd2(dim, new, today):
    dim = dim.copy()
    cur = dim[dim["is_current"]].set_index("id")["city"]
    todo = new[new["city"] != new["id"].map(cur)]
    old = dim["is_current"] & dim["id"].isin(todo["id"])
    dim.loc[old, ["valid_to", "is_current"]] = [today, False]
    add = todo.assign(valid_from=today, valid_to=OPEN,
                      is_current=True)
    return pd.concat([dim, add], ignore_index=True)

dim = pd.DataFrame({"id": [1, 2, 3],
    "city": ["Pune", "Delhi", "Agra"],
    "valid_from": "2025-01-01", "valid_to": OPEN,
    "is_current": True})
new = pd.DataFrame({"id": [1, 2, 4],
    "city": ["Pune", "Goa", "Kochi"]})
print(scd2(dim, new, "2026-03-01"))
```

**The idea.**
1. **Compare.** `map(cur)` looks up each customer's current city. A new customer has none and gets `NaN` (pandas for "missing"), which never equals a city. So `todo` holds changed **and** new customers.
2. **Close.** Current rows of customers in `todo` get an end date.
3. **Add.** Every row in `todo` becomes a new current row.

**Trap: overwriting the city.** `Delhi` → `Goa` in place is shorter, but then last year's sales suddenly count for Goa. Type 2 exists to keep that history.

Customer 3 is missing from `new` and stays open. Ask whether missing means deleted.

**Listed in public interview-prep sources:** Amazon; data engineer roles. Sources: [leetcode.com](https://leetcode.com/discuss/post/8640351/).

> "I compare today's rows with the current versions, close the current row of each changed customer, and append a new open row for changed and brand-new customers. Unchanged rows are untouched, so a rerun changes nothing."
