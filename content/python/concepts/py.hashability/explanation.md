A value is **hashable** when Python can compute a fixed number from it, its **hash**, that never changes while the value exists. Only hashable values can be dict keys or set items.

Why care: `TypeError: unhashable type: 'list'` surprises every beginner, and "why can't a list be a dict key?" is a classic interview question.

```python
spots = {}
spots[(1, 2)] = "A"     # fine: a tuple
spots[[1, 2]] = "B"     # TypeError: unhashable type: 'list'
```

**Why it happens.** A dict does not search its keys one by one. When you store a key, Python runs it through `hash()` to get a number, and that number picks the spot where the entry is filed. When you look the key up later, Python hashes it again and goes straight to the same spot. This only works if the key gives the **same number every time**.

Now imagine a list key were allowed. You store `[1, 2]`; its hash picks spot 5. Then you run `key.append(3)`. The list now holds different values, so its hash would be a different number, say spot 2. The lookup goes to spot 2, finds nothing, and the entry is **lost**, even though it is still sitting in spot 5. Python prevents this by refusing to hash its built-in containers that can change: lists, dicts and sets.

**What is hashable.**
- Hashable: numbers, strings, `True`/`False`, `None`, tuples whose items are all hashable, and `frozenset` (a set that cannot change).
- Not hashable: lists, dicts and sets, because they can change in place.

A tuple is only as hashable as its contents: `([1], 2)` holds a list, so it is rejected too.

**The fix.** Convert the changeable value into an unchangeable one before using it as a key: `tuple(my_list)` for a list, `frozenset(my_set)` for a set. For example, to count how often each pair of coordinates appears, store `(x, y)` tuples, not `[x, y]` lists.

The same rule covers sets: `{[1, 2]}` fails for the same reason, because a set files its items by hash exactly like dict keys.

> "Dicts and sets file keys by their hash, and look them up by hashing again. A key that changed would hash to a different spot and be lost, so keys must be hashable: their hash never changes. Immutable values like strings and tuples qualify; lists, dicts and sets don't. Use `tuple()` or `frozenset()`."
