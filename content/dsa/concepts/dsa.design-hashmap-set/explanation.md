"Implement a hash map without using `dict`" is a common coding round. It needs only three ideas you already know: **buckets** chosen by a hash, **chaining** for collisions, and **resizing** when buckets fill up.

**The layout.** A list of buckets. Each bucket is a small list of `[key, value]` pairs. The bucket for a key is `hash(key) % len(buckets)`: the key's hash number, reduced to a valid index by taking the remainder.

```python
class MyHashMap:
    def __init__(self, size=4):
        self.buckets = [[] for _ in range(size)]
        self.count = 0                       # number of pairs stored

    def _bucket(self, key):
        return self.buckets[hash(key) % len(self.buckets)]

    def put(self, key, value):
        b = self._bucket(key)
        for pair in b:
            if pair[0] == key:               # key already here: update
                pair[1] = value
                return
        b.append([key, value])               # new key: add a pair
        self.count += 1
        if self.count / len(self.buckets) > 0.75:
            self._resize()

    def get(self, key):
        for k, v in self._bucket(key):
            if k == key:
                return v
        return None

    def remove(self, key):
        b = self._bucket(key)
        for i, pair in enumerate(b):
            if pair[0] == key:
                b.pop(i)
                self.count -= 1
                return

    def _resize(self):
        old = self.buckets
        self.buckets = [[] for _ in range(2 * len(old))]
        for b in old:
            for k, v in b:
                self._bucket(k).append([k, v])
```

**Walking through it.** In Python a small integer hashes to itself, so with 4 buckets key 5 goes to bucket 1 and key 9 also goes to bucket 1. That is a collision, and it needs no special code: both pairs share bucket 1's list, and `==` on the key tells them apart.

- `put(9, 'z')` finds 9 already in its bucket and **updates** the value. Forgetting this check stores duplicate keys, the most common bug.
- `get` and `remove` look only inside one bucket, never the whole table.
- The **load factor** is pairs ÷ buckets. When it passes 0.75, `_resize` doubles the table and re-places every pair, because a key's bucket depends on the table size.

**Costs.** `put`, `get` and `remove` are O(1) on average because each bucket stays short. They become O(n) in the worst case, if many keys share one bucket. A resize costs O(n), but it is rare enough that `put` stays O(1) **amortized** (averaged over many calls). A **hash set** is the same class storing keys without values.

> "I keep an array of buckets, each a list of key-value pairs, and pick the bucket with hash(key) modulo the size. Put updates or appends, get and remove scan one bucket, and I double and rehash past a 0.75 load factor: O(1) average, O(n) worst case."
