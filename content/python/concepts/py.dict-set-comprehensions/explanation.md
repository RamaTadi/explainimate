The comprehension you know from lists also works in **curly braces**. With a `key: value` pair it builds a **dict**; with a single expression it builds a **set**.

Why care: building a lookup table in one line is an everyday task, and "how do you build a dict with a comprehension?" is a common first question.

```python
words = ["apple", "kiwi", "fig", "kiwi"]

lengths = {w: len(w) for w in words}
print(lengths)   # {'apple': 5, 'kiwi': 4, 'fig': 3}

firsts = {w[0] for w in words}
print(firsts)    # {'a', 'k', 'f'}  (order may differ)
```

**Same pipeline, different container.** Exactly as in a list comprehension, Python loops over `words`, applies an optional `if` filter, and evaluates the part before `for` for each item. Only the collecting step changes:
- **Dict:** the part before `for` is `key: value`. Each item adds one entry: `"apple"` becomes the entry `"apple": 5`.
- **Set:** the part before `for` is one expression. Each result is added to a set, which keeps only one copy of each value.

**Duplicates.** A dict can hold each key only once. When the second `"kiwi"` arrives, it writes to the existing `"kiwi"` key instead of adding a new entry, so the dict has three entries, not four. If the values differ, the **last one wins**. In a set, a repeated value simply disappears: `{w[0] for w in words}` holds `'k'` once.

**The colon decides.** `{x: ... for ...}` is a dict; `{x for ...}` is a set. Watch out for the empty case: `{}` on its own is an empty **dict**. An empty set is written `set()`.

**Handy patterns.**
- Transform a dict: `{k: v * 2 for k, v in prices.items()}`. `prices.items()` gives each key and value as a pair.
- Filter: `{w: len(w) for w in words if len(w) > 3}`.

**Set comprehension vs `set(words)`.** If you only want the unique items, `set(words)` is simpler. Use a set comprehension when you also transform or filter each item, such as taking the first letter.

> "Dict and set comprehensions use braces: `{k: v for x in items}` builds a dict, where a repeated key keeps the last value, and `{expr for x in items}` builds a set, which drops duplicates. The colon is the difference, and `{}` alone is an empty dict."
