A **hash set** is a hash map that keeps only keys, with no values. It answers one question fast: *is this item in here?*

Why care: "set vs list?" and "remove duplicates from an array" are fresher favourites, and a set is the usual answer to both.

**The smallest example.**

```python
s = set()
s.add(7)
s.add(3)
s.add(7)          # already there: nothing happens
print(s)          # {3, 7}
print(3 in s)     # True
print(5 in s)     # False
```

**How it works.** A set stores items in an array of **buckets** (numbered slots). To place or find an item, it computes `hash(item)`, a number worked out from the item, and turns that number into a bucket index. Then it looks in that one bucket only.

- `s.add(7)` goes to 7's bucket. If 7 is already there, the set leaves it alone. That is why a set **never holds duplicates**.
- `3 in s` jumps to 3's bucket and checks it. No scanning, so it takes **O(1) on average**, however big the set is.
- `x in some_list` has no buckets. It compares `x` with item after item: O(n).

**Removing duplicates, keeping order.**

```python
nums = [4, 1, 4, 2, 1]
seen, result = set(), []
for x in nums:
    if x not in seen:     # O(1) check
        seen.add(x)
        result.append(x)
print(result)             # [4, 1, 2]
```

One pass with O(1) checks makes this **O(n) time**, using O(n) extra space for `seen`. Checking each item against `result` (a list) instead would be O(n²). The shortcut `list(set(nums))` also removes duplicates, but a set has no order, so it may shuffle them.

**Rules of thumb.**
- Use a set when you only ask "have I seen this?" Use a map when you also need a value per key, such as a count.
- Items must be **hashable**: numbers, strings and tuples work, lists do not, because a list can change after it is filed in a bucket.

> "A hash set is a hash map without values: the hash picks a bucket, so add and membership checks are O(1) on average, and duplicates are ignored. To de-duplicate in order, keep a `seen` set while scanning once: O(n)."
