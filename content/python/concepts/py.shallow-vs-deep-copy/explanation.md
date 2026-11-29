Copying a container can mean two different things. A **shallow copy** makes a new container but reuses the same items inside it. A **deep copy** also copies the items, and the items inside those, all the way down.

The difference only matters for nested mutable data, like a list of lists or a dict of dicts. That is exactly where "I copied it, but it still changed!" bugs come from.

```python
import copy
a = [[1, 2], [3]]
c = a.copy()           # shallow
d = copy.deepcopy(a)   # deep
a[0].append(9)
print(c)   # [[1, 2, 9], [3]]  (inner list shared)
print(d)   # [[1, 2], [3]]     (fully independent)
```

**How it works.** Containers hold references. A shallow copy builds a new outer list and copies a's references into it, so `c[0] is a[0]`. Adding to or replacing items in `c` doesn't affect `a`, but mutating a shared inner list does. Every everyday copy is shallow: `a[:]`, `list(a)`, `a.copy()`, `dict(d)`, `{**d}` and `copy.copy(x)`.

`copy.deepcopy` walks every object reachable from the original and builds a new one for each mutable object. Immutable values like ints and strings are reused, since sharing them is safe. It keeps a **memo**, a dict from each original's `id()` to its copy. The memo means an object referenced twice is copied once, and a list that contains itself doesn't loop forever.

The same sharing explains a classic bug. `[[0] * 3] * 3` repeats one reference to a single row list, so `grid[0][0] = 1` changes every row. Build the rows with `[[0] * 3 for _ in range(3)]` instead.

**Rule of thumb:** a shallow copy is enough when the items are immutable or you only add, remove or replace them. Use `deepcopy` sparingly, because it is slow and some objects, like locks and open files, can't be copied.

> "A shallow copy is a new container holding the same references. deepcopy recursively copies everything mutable, using a memo to keep shared references shared and handle cycles."
