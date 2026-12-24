**Problem.** A CSV file (plain text, values separated by commas) is too big for memory. Write a function that hands out its records one at a time, then add up the amounts.

| id | amount |
|---|---|
| 1 | 40 |
| 2 | 15 |
| 3 | 60 |
| 4 | 25 |

Expected total: `140`.

```python
def read_orders(path):
    with open(path) as f:
        next(f)  # skip the header line
        for line in f:
            oid, amt = line.strip().split(",")
            yield {"id": int(oid), "amt": int(amt)}

total = 0
for order in read_orders("orders.csv"):
    total += order["amt"]
print(total)   # 140
```

**The idea.** A function that contains `yield` is a **generator**. It hands out one value, pauses, and continues from the same place when the next value is requested.

A file can be read the same way: `for line in f` fetches the next line only when it is needed. Together they form a chain in which one record is in use at a time. A longer file takes more time, O(n) for n lines, but about the same memory, O(1).

`with` closes the file when the generator finishes.

**Trap: loading everything by accident.** `f.read()`, `f.readlines()` and `list(read_orders(...))` all put the whole file in memory. They work on a small test file and fail on the real one.

**Good to mention.** A generator can be used only **once**. To read again, call `read_orders` again. And `split(",")` breaks when a value itself contains a comma, so real code should use Python's `csv.reader(f)`, which also reads row by row.

**Listed in public interview-prep sources:** data engineer roles. Sources: [dev.to](https://dev.to/datadriven/top-12-python-interview-problems-for-data-engineers-with-answers-54mh), [dataquest.io](https://www.dataquest.io/blog/python-interview-questions/), [analyticsvidhya.com](https://www.analyticsvidhya.com/blog/2025/07/python-interview-questions-for-data-analyst/).

> "I write a generator that loops over the file object and yields one parsed record per line. Only one record is in memory at a time, so memory stays constant however large the file is."
