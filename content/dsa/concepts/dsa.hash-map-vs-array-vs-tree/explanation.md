Three structures can map keys to values: an **array** indexed by the key, a **hash map**, and a **tree map** (a balanced binary search tree that keeps keys sorted). Each is fastest for different questions.

Why care: "when would you use a hash map instead of an array?" and "HashMap vs TreeMap?" are common follow-ups.

Take the keys 3, 7, 9, 12, 14.

**Array, index = key.** Store each value at `a[key]`. Lookup is a direct jump: **O(1)**. But this only works when keys are **small, dense integers**. Key 1,000,000 needs a million slots, mostly empty, and a key like `"ann"` has no slot at all.

**Hash map.** A hash function turns any key into a bucket number, here `key % 8`. Lookup is **O(1) on average** for any hashable key. The price: buckets follow hash order, not key order. To list keys sorted you must sort them, **O(n log n)**. To find all keys between 5 and 10 you must check **every** key, **O(n)**.

**Tree map.** Keys live in a balanced BST (binary search tree): smaller keys to the left, larger to the right. Lookup walks one path: **O(log n)**, slower than a hash map. But order comes free. An inorder walk (left, node, right) lists keys sorted in O(n). A range query finds the first key ≥ 5 in O(log n), then walks forward in order until it passes 10: **O(log n + k)** for k results.

| need | array | hash map | tree map |
|---|---|---|---|
| get / put | O(1) | O(1) avg | O(log n) |
| keys in order | O(key range) | O(n log n) | O(n) |
| range a..b | O(b - a) | O(n) | O(log n + k) |

**Rules of thumb.** Small integer keys: an array. Exact lookups only: a hash map, the default. Order, ranges, "next bigger key": a tree map.

In Python, `dict` is a hash map. It remembers insertion order, not sorted order. Python has no built-in tree map; Java's `TreeMap` and C++'s `std::map` are balanced trees.

> "Use an array for small dense integer keys, a hash map for O(1) average lookups on any key with no order, and a balanced tree map when you need sorted iteration, range queries or min/max, at O(log n) per operation."
