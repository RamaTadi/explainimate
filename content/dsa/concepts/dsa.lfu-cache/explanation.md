An **LFU cache** (least frequently used cache) holds at most `capacity` keys. When it is full, it evicts the key that has been **used the fewest times**. If several keys tie, it evicts the least recently used of them.

Why care: it is the classic follow-up to "design an LRU cache", and the interviewer wants O(1) again.

```python
cache = LFUCache(3)
cache.put("a", 1); cache.put("b", 2); cache.put("c", 3)
cache.get("a"); cache.get("a")   # a used 3 times (put counts once)
cache.get("b")                   # b used 2 times, c only 1
cache.put("d", 4)                # full: evicts c, the least used
```

**The difference from LRU.** LRU asks "used longest ago?". LFU asks "used least often?". A key read a hundred times survives in LFU even if it was not touched recently.

**The structure.** Three parts work together:
- a map `key -> (value, freq)`, where `freq` is how many times the key has been used;
- a map `freq -> bucket`, where each **bucket** is a list of the keys with that count, ordered newest to oldest, exactly like an LRU list;
- a number `min_freq`: the smallest count that currently has any keys.

**How the operations work.**
- A use (`get`, or `put` on an existing key) moves the key from bucket `f` to the front of bucket `f + 1`. If bucket `f` is now empty and `f` was `min_freq`, then `min_freq` becomes `f + 1`.
- `put` of a new key when full removes the **oldest key in the `min_freq` bucket** and deletes it from the maps. The new key enters bucket 1, and `min_freq` resets to 1, because nothing can be lower.

Every step is a map lookup or a constant number of list changes, so `get` and `put` stay O(1). The tie-break comes for free: inside a bucket, the oldest key sits at the back.

**Why not a heap?** A heap ordered by count also finds the least used key, but every use would need an O(log n) update. Buckets plus `min_freq` avoid any searching.

> "LFU evicts the least frequently used key, breaking ties by recency. I keep key to (value, count), count to an LRU-ordered bucket, and min_freq. A use moves the key up one bucket; eviction pops the oldest key from the min_freq bucket. Everything is O(1)."
