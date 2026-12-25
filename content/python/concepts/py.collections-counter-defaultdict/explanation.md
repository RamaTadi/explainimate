`Counter` and `defaultdict` are two ready-made dicts from the `collections` module. They remove the "is the key there yet?" step from counting and grouping.

Why care: "count word frequency in a sentence" is a top beginner interview task, and these turn it into one line.

```python
from collections import Counter

words = "the cat the dog the".split()
counts = Counter(words)
print(counts)                  # Counter({'the': 3, 'cat': 1, 'dog': 1})
print(counts.most_common(1))   # [('the', 3)]
print(counts["zebra"])         # 0   (no KeyError)
```

**Counter** is a dict whose values are counts. Give it anything you can loop over and it tallies each item. A missing key reads as **0** instead of raising `KeyError`, and reading it does not add it. `most_common(n)` returns the `n` largest counts as `(item, count)` pairs, largest first. Compare it with the manual version from the dict-methods lesson: `counts[w] = counts.get(w, 0) + 1` inside a loop.

**defaultdict** is a dict that knows how to fill in a missing key. You give it a **factory**: something Python can call with no arguments to make a fresh starting value. `list` makes `[]`, `int` makes `0`.

```python
from collections import defaultdict

groups = defaultdict(list)
for w in ["apple", "bean", "avocado"]:
    groups[w[0]].append(w)
print(dict(groups))   # {'a': ['apple', 'avocado'], 'b': ['bean']}
```

**Why it works.** When `groups["a"]` is missing, a normal dict raises `KeyError`. A `defaultdict` instead calls the factory, **stores** the new `[]` under `"a"`, and returns it, so `.append` works on the very first word. Every later `"a"` word finds the list already there. It is `setdefault(k, [])` built into every lookup.

**One gotcha.** With a `defaultdict`, even just **reading** a missing key creates it. `if groups["z"]:` quietly adds `"z": []`. To test whether a key exists, use `"z" in groups` or `groups.get("z")`, which never create anything.

**Which one?** Counting things: `Counter`. Building lists or sets per key, or summing per key: `defaultdict(list)`, `defaultdict(set)` or `defaultdict(int)`.

> "`Counter(iterable)` tallies items, returns 0 for missing keys and has `most_common`. `defaultdict(factory)` calls the factory to create, store and return a default on a missing key, ideal for grouping. Careful: reading a missing key on a defaultdict inserts it."
