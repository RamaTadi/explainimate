If you teach your class what "equal" means with **`__eq__`**, you must also give it a matching **`__hash__`**. The rule: **objects that are equal must have equal hashes.**

Why care: "Why define `__hash__` when you define `__eq__`?" is a classic question, and getting it wrong breaks sets and dicts quietly.

**The default.** A plain object is equal only to itself, and its hash comes from its identity (which object it is):

```python
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

p, q = Point(1, 2), Point(1, 2)
p == q          # False
len({p, q})     # 2
```

**Add `__eq__` only, and the class loses its hash:**

```python
    def __eq__(self, o):
        return (self.x, self.y) == (o.x, o.y)

p == q   # True
{p}      # TypeError: unhashable type: 'Point'
```

Python does this on purpose. The old identity hash would give `p` and `q` different hashes even though they are now equal, which breaks the rule.

**Why the rule matters.** A set (or dict) does not compare a new item with every item it holds. It first computes the item's **hash**, a number that picks one **bucket**, a slot in the set's internal table. It then uses `==` only against items in that bucket. If two equal objects had different hashes, they would land in different buckets, never be compared, and both stay in the set.

**The fix:** hash the same fields that `__eq__` compares.

```python
    def __hash__(self):
        return hash((self.x, self.y))

len({p, q})     # 1
```

Now `p` and `q` get the same hash, land in the same bucket, `==` says they match, and the set keeps one.

Two habits keep this safe:
- Use exactly the fields `__eq__` uses, usually by hashing a tuple of them.
- Don't change those fields while the object is in a set or is a dict key. Its hash would change and the set would look in the wrong bucket.

> "Sets and dicts find a bucket by hash, then confirm with `==`, so equal objects must have equal hashes. Defining `__eq__` alone makes a class unhashable; add `__hash__` that hashes the same fields, which should not change."
