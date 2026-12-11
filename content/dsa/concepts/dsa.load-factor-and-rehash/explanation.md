The **load factor** of a hash table is how full it is: the number of items divided by the number of buckets. When it gets too high, the table **grows** and **rehashes**: it makes a bigger bucket array and places every key again.

This is the "why resize?" half of how a HashMap works, and it explains how a hash map stays O(1) on average as it fills.

```text
integer keys, the hash of an integer is the number itself
4 buckets:  5 % 4 = 1   9 % 4 = 1   2 % 4 = 2   13 % 4 = 1
load factor = 4 items / 4 buckets = 1.0  -> bucket 1 holds a chain 5 -> 9 -> 13
8 buckets:  5 % 8 = 5   9 % 8 = 1   2 % 8 = 2   13 % 8 = 5
load factor = 4 / 8 = 0.5                -> longest chain is now 2
```

**Why crowding hurts.** Each bucket holds a small chain of keys that collided there. More items in the same number of buckets means longer chains, so `get` must compare more keys. At 1.0 above, finding 13 means checking three keys in one chain. Push it further and lookups drift from O(1) towards O(n).

**The threshold.** The table checks the load factor on every insert. When it would pass a set limit, often **0.75**, the table resizes. Tables that use open addressing usually resize earlier, because their probe runs grow fast.

**Rehashing: why every key must move.** The new array is typically twice as big. You cannot copy bucket 1 into new bucket 1, because a key's bucket is `hash(key) % number_of_buckets`. Change the number of buckets and the answer changes: 13 was in bucket 1 of 4, but belongs in bucket 5 of 8. So the table inserts every key again into the new array, then drops the old one. Keys spread out and chains shrink.

**Cost.** One rehash touches all n keys: **O(n)**. But because the size doubles, rehashes get rarer as the table grows, exactly like a dynamic array. Spread over all inserts, each insert is still **O(1) amortized**, and the low load factor keeps lookups fast.

**Trade-off.** A lower threshold means shorter chains but more empty buckets, so more memory. A higher one saves memory but slows lookups.

> "Load factor is items divided by buckets. When it passes a threshold such as 0.75, the table doubles its buckets and rehashes every key, because each key's index depends on the bucket count. One rehash is O(n), but doubling makes inserts O(1) amortized and keeps lookups O(1) on average."
