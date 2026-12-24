**Problem.** Given a list of products as (name, price) pairs, keep those that cost at least 8, order them from cheapest to dearest, and return their names in capitals. Use `filter`, `sorted` and `map` with `lambda`.

| items | expected output |
|---|---|
| lamp 25, pen 2, bag 30, mug 8, cup 5 | `['MUG', 'LAMP', 'BAG']` |

```python
items = [("lamp", 25), ("pen", 2), ("bag", 30),
         ("mug", 8), ("cup", 5)]

kept = filter(lambda p: p[1] >= 8, items)
ordered = sorted(kept, key=lambda p: p[1])
names = list(map(lambda p: p[0].upper(), ordered))
print(names)   # ['MUG', 'LAMP', 'BAG']
```

**The idea.** A **lambda** is a small function without a name, written where it is needed. `lambda p: p[1]` takes a pair `p` and returns its second part, the price. Each tool uses its lambda for a different job:

- `filter` **keeps** the items for which the lambda returns True.
- `sorted` **orders** the items by the value that the `key` lambda returns. The items themselves don't change.
- `map` **changes** every item into what the lambda returns.

**Trap: `filter` and `map` can be read only once.** They don't return a list. They return an **iterator**, which hands out items one at a time when asked. `sorted(kept)` reads it to the end, so a later `list(kept)` gives `[]`. If you need the items twice, write `kept = list(filter(...))`. `sorted` always returns a real list.

**Alternative.** A list comprehension does the filtering and changing in one line, and many Python programmers find it easier to read:

```python
[p[0].upper() for p in sorted(items, key=lambda p: p[1]) if p[1] >= 8]
```

It gives the same result. `sorted` with a `key` lambda stays useful in both versions.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [medium.com](https://medium.com/@krthiak/pyspark-sql-and-python-hands-on-interview-questions-day-92-of-100-days-of-data-engineering-ai-ef14419c98a6).

> "filter keeps items, sorted with a key orders them, and map changes them. filter and map return iterators that can be read once, so I wrap them in list if I need the result again."
