A handful of dict methods cover the everyday jobs: reading safely, looping, merging and building up values.

```python
ages = {"Ada": 36, "Bo": 25}

print(ages.get("Zed"))       # None   (no KeyError)
print(ages.get("Zed", 0))    # 0      (your default)

for name, age in ages.items():
    print(name, age)         # Ada 36 / Bo 25

ages.update({"Bo": 26, "Cy": 41})
print(ages)                  # {'Ada': 36, 'Bo': 26, 'Cy': 41}
```

**`d[k]` vs `d.get(k)`.** The most asked question. `d[k]` raises a `KeyError` when the key is missing. `d.get(k)` returns `None` instead, and `d.get(k, default)` returns your default. Neither one changes the dict. Choose by meaning: if a missing key would be a **bug**, use `d[k]` so it fails loudly at the right line. If missing is **normal**, use `get` with a sensible default. Using `get` everywhere can hide bugs: a misspelled key quietly becomes `None` and breaks something later.

`get` gives the classic counting pattern:

```python
counts = {}
for word in ["a", "b", "a"]:
    counts[word] = counts.get(word, 0) + 1   # {'a': 2, 'b': 1}
```

**Looping.** `for k in d` gives the **keys**. `d.values()` gives the values. `d.items()` gives `(key, value)` pairs, which the loop header unpacks into two names. That is the usual way to loop over a dict.

**Merging two dicts.** `a.update(b)` copies every pair of `b` into `a`, **changing `a` in place**. `a | b` builds a **new** dict and leaves both alone. In both, when a key is in both dicts, **the right-hand one wins**: `{"y": 2} | {"y": 20}` is `{"y": 20}`.

**`setdefault`.** `d.setdefault(k, default)` returns `d[k]` if the key exists. If not, it first stores `default` under `k`, then returns it. That makes grouping a one-liner:

```python
groups = {}
for w in ["apple", "avocado", "bean"]:
    groups.setdefault(w[0], []).append(w)
# {'a': ['apple', 'avocado'], 'b': ['bean']}
```

Note the difference from `get`: `get` never adds anything, `setdefault` adds the key when it is missing. Later, `defaultdict` makes this pattern even shorter.

> "`d[k]` raises KeyError on a missing key; `d.get(k, default)` returns a default and never changes the dict. Loop with `.items()` for key-value pairs. `update` merges in place and `a | b` returns a new dict, right side winning. `setdefault` inserts a default if the key is missing."
