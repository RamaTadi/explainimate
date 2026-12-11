A **collision** is when two different keys land in the same bucket of a hash map. It is unavoidable: there are far more possible keys than buckets. Every hash map needs a rule for it.

"How are collisions handled?" is the standard follow-up to "how does a HashMap work?", and the answer explains why hash maps are O(1) **on average** rather than always.

```text
toy hash (illustrative), 8 buckets:
  "bob" -> bucket 3      "tan" -> bucket 3      collision!
```

**Chaining.** Each bucket holds a small list of entries. To insert `tan`, hash to bucket 3 and append it to that bucket's list, after `bob`. To look up `tan`, hash to bucket 3 and walk the list, comparing each stored key with `==`: `bob` no, `tan` yes. Only that one short list is searched, never the whole table.

**Open addressing.** Every slot holds at most one entry, and everything stays inside the array. To insert `tan`, hash to slot 3. It is taken, so **probe**: try other slots by a fixed rule. The simplest rule, **linear probing**, tries the next slot. Slot 4 is free, so `tan` goes there. To look up `tan`, start at slot 3 and follow the same rule: `bob` no, then slot 4, `tan` yes. If the search reaches an **empty** slot, the key is not in the table.

In both schemes the `==` comparison is what tells colliding keys apart. The hash only says where to start looking.

**Trade-offs.**
- **Chaining** is simple and keeps working even when there are more entries than buckets. The price is extra list nodes, scattered in memory.
- **Open addressing** needs no extra nodes and keeps entries together in one array, which is fast to scan. But as the table fills, probe runs grow long, so it must stay well below full.

Java's `HashMap` uses chaining. Python's `dict` uses open addressing, with a smarter probe order than "next slot".

**Why it matters.** Each collision adds a comparison. With a good hash and a table that isn't crowded, buckets stay short and operations stay O(1) on average. That is why hash maps grow their array as they fill up.

> "A collision is two keys mapping to one bucket. Chaining keeps a list per bucket and scans it; open addressing probes other slots, such as the next one, until it finds a free slot. Lookups follow the same path and compare keys with ==. Both are O(1) on average while collisions stay rare."
