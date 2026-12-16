A **data pipeline** is a chain of automated steps that moves data from a source to a sink and changes it on the way. Each step's output is the next step's input.

Why care: "What is a data pipeline, and what are its stages?" is one of the first questions in any data interview, and every later topic builds on it.

**The three classic stages.**
1. **Extract**: read a copy of the data from the source, such as today's orders from the shop database. The source is not changed.
2. **Transform**: clean and reshape it. Remove duplicate rows, set aside rows that break a rule, turn text like `"25.00"` into the number 25.0, rename columns.
3. **Load**: write the result into the sink, such as a warehouse table.

Here is the transform step on four tiny rows:

```python
raw = [
    {"id": 1, "amount": "25.00"},
    {"id": 1, "amount": "25.00"},   # duplicate
    {"id": 2, "amount": None},      # no amount: reject
    {"id": 3, "amount": "12.50"},
]
seen, clean = set(), []
for r in raw:
    if r["id"] in seen or r["amount"] is None:
        continue
    seen.add(r["id"])
    clean.append({"id": r["id"], "amount": float(r["amount"])})
print(len(raw), "->", len(clean))   # 4 -> 2
```

**Automated** is the key word. Nobody copies files by hand. The pipeline runs on a schedule, such as every night at 2 a.m., or continuously as new data arrives.

**Count rows at every step.** A pipeline can lose data silently: a filter that is too strict, a failed write that nobody notices. So check that the numbers add up. If 6 rows are extracted, 4 loaded, 1 dropped as a duplicate and 1 rejected, then 6 = 4 + 1 + 1 and every row is accounted for. If only 3 arrive in the warehouse, a row vanished without a reason, and the run should be treated as failed. Keeping rejected rows somewhere visible, instead of throwing them away, makes this check possible.

> A data pipeline is a chain of automated steps that extracts data from a source, transforms it (cleans and reshapes it) and loads it into a sink, on a schedule or continuously. I check row counts at each step so nothing is lost silently.
