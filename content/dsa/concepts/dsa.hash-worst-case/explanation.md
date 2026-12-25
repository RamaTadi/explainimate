A hash map lookup is O(1) **on average**, not always. If many keys land in the same bucket, a lookup has to compare against each of them, and in the worst case it becomes **O(n)**, no faster than scanning a list.

Why care: "is a hash map lookup always O(1)?" is a favourite follow-up. The strong answer names the assumption behind O(1) and what breaks it.

**Where O(1) comes from.** A hash map keeps an array of **buckets**. A key's hash, a number computed from the key, picks one bucket. With **chaining**, each bucket holds a small list of the entries that landed there, and a lookup compares the key with each entry in that list. O(1) assumes the hash spreads keys evenly, so every list stays short.

**When it breaks.** Take a toy map with 8 buckets and the hash *key % 8* (the remainder after dividing by 8).

```text
keys 3, 12, 25, 30, 47, 50  -> buckets 3, 4, 1, 6, 7, 2   one per bucket
keys 8, 16, 24, 32, 40, 48  -> buckets 0, 0, 0, 0, 0, 0   all in bucket 0
```

Looking up 48 in the second map compares 8, 16, 24, 32, 40 and finally 48: six comparisons for six keys. With n keys in one bucket, that is n comparisons: O(n). Inserting n such keys costs O(n²) in total.

**What causes it.**
- A **weak hash** that ignores part of the key, or keys that share a pattern the hash cannot break up (here, all multiples of 8).
- An **attacker** who sends keys chosen to collide, slowing a server to a crawl.

**How real maps defend.**
- Hash functions that mix every part of the key.
- A random hash seed picked when the program starts (Python does this for strings), so attackers cannot predict collisions.
- Growing the table as it fills, so buckets stay short.
- Some libraries turn a very long bucket into a balanced search tree, which caps that bucket's cost at O(log n).

**Why keys must not change.** An entry is filed in the bucket its hash picked when it was inserted. If the key changes afterwards, its hash changes, the next lookup goes to a different bucket, and the entry is lost. That is why Python refuses lists as dict keys.

> "Hash map operations are O(1) on average because the hash spreads keys across buckets. If many keys collide in one bucket, a lookup scans them all: O(n) worst case. Good hash functions, random seeds and resizing keep it rare, and keys must be immutable."
