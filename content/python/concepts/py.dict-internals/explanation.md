Since CPython 3.6 a `dict` is a **compact hash table** made of two arrays (CPython 3.12, `Objects/dictobject.c`):

- **indices** — a sparse array of `2^k` small integers (1 byte each up to 128 slots). Each slot is `EMPTY` (−1), `DUMMY` (−2) or the position of an entry.
- **entries** — a dense array of `(hash, key, value)` rows, appended in insertion order. (All-`str`-key dicts drop the hash column; `str` caches its own hash.)

**Lookup.** Compute `hash(key)`, start at slot `hash & mask`. If the slot is taken, probe with `perturb >>= 5; i = (5*i + perturb + 1) & mask` — open addressing, no chaining; `perturb` folds in the hash's high bits. At an occupied slot the key matches if it is the **same object**, or has the **same stored hash and compares `==`**. An `EMPTY` slot ends the search.

**Delete.** The slot becomes `DUMMY` (a tombstone: "keep probing"), and the entry row becomes a hole. Neither is reclaimed until the next resize.

**Resize.** A table of `n` slots accepts `2n/3` entries (8 → 5). The next insert rebuilds to the smallest power of two ≥ `3 × len`, compacting holes and reusing stored hashes. Deleting never shrinks a dict.

**Order.** Iteration walks the entries array, so order is insertion order — a CPython detail in 3.6, a **language guarantee since 3.7**.

**Instances.** Objects of a class share one keys table (PEP 412 *key-sharing*); each instance stores only its values.

**Hashability.** Keys need a `__hash__` that never changes while stored and agrees with `__eq__`: `a == b ⇒ hash(a) == hash(b)`. Defining `__eq__` alone sets `__hash__ = None`.

```python
d = {1: 'a', 1.0: 'b', True: 'c'}
print(d)   # {1: 'c'} — equal keys with equal hashes are one key
```

> Interview sentence: *"A dict is an open-addressing hash table split into a sparse indices array and a dense insertion-ordered entries array; it probes with a perturbed `5i+1` sequence, leaves tombstones on delete, and resizes at 2/3 load — so average O(1), ordered since 3.7, and keys must be hashable with `__hash__` consistent with `__eq__`."*
