**Problem.** Given a dictionary, return a new one with the same entries ordered by value, largest first.

| input | expected output |
|---|---|
| `{'pen': 4, 'mug': 9, 'bag': 2, 'cap': 7}` | `{'mug': 9, 'cap': 7, 'pen': 4, 'bag': 2}` |

```python
def sort_by_value(d):
    pairs = d.items()
    ranked = sorted(pairs, key=lambda p: p[1],
                    reverse=True)
    return dict(ranked)

stock = {"pen": 4, "mug": 9, "bag": 2, "cap": 7}
print(sort_by_value(stock))
# {'mug': 9, 'cap': 7, 'pen': 4, 'bag': 2}
```

**The idea.** A dictionary has no "sort by value" method, so go through a list:

1. **Take it apart.** `d.items()` gives each entry as a pair, such as `('pen', 4)`.
2. **Sort the pairs.** `key` is a small function that tells `sorted` what to compare. `lambda p: p[1]` means "given a pair, use its second part", which is the value. `reverse=True` puts the largest first.
3. **Put it back.** `dict(ranked)` builds a new dictionary from the pairs. A dictionary keeps its entries in the order they were added, so the sorted order stays.

The original dictionary does not change.

**Trap: sorting the dictionary itself.** Looping over a dictionary gives only its **keys**, so the values are never looked at:

```python
stock = {"pen": 4, "mug": 9, "bag": 2, "cap": 7}
print(sorted(stock, reverse=True))
# ['pen', 'mug', 'cap', 'bag']
```

You get a list of names from Z to A, not a dictionary ordered by amount.

**Alternative.** `sorted(d, key=d.get, reverse=True)` returns just the **keys**, ordered by their values. It is handy when the interviewer only wants the names.

**Cost.** Sorting n entries takes O(n log n) time.

> "I sort d.items() with a key that picks the value, reverse=True for descending, and pass the result to dict. It works because a dictionary keeps insertion order. The cost is O(n log n)."
