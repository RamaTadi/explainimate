An **index** is an extra structure that lets a database find rows without reading the whole table. The two classic kinds are a **hash index** and a **tree index** (a B+ tree). Which one helps depends on the question you ask.

Why care: "Hash index vs B-tree index?" is a common interview question, and the answer comes down to one word: **order**.

**Hash index: one hop for an exact match.** A **hash function** turns a key into a bucket number, for example `hash(42) = 3`. The index stores the entry for 42 in bucket 3. To answer `WHERE id = 42`, the database computes `hash(42)` and goes straight to bucket 3. On average that is constant time, one hop, no matter how big the table is.

**But hashing destroys order.** A good hash function scatters keys on purpose so buckets fill evenly. That means 40, 41, 42 and 43 land in unrelated buckets (illustrative):

```
bucket:  0   1   2   3   4   5   6   7
key:     44  41  -   42  -   40  45  43
```

Now ask `WHERE id BETWEEN 40 AND 45`. Nothing tells you which buckets hold those keys, so the database must look in **every bucket**, which is no better than scanning the table. The same goes for `ORDER BY id` and prefix searches such as `LIKE 'ab%'`.

**Tree index: a few hops, and it keeps order.** A B+ tree keeps keys sorted. An exact match goes from the root down to a leaf: a few steps, growing slowly (logarithmically) with the table, typically 3 or 4 page reads. A range finds the first key, 40, then walks along the linked leaves (41, 42, 43, 44, 45) and stops. Sorted output and prefix searches work the same way.

**The trade-off.**

- Exact match only, at huge volume, often in memory: **hash** (key-value stores, caches, the temporary hash tables a database builds for joins).
- Anything with ranges, sorting or prefixes, or when you are not sure: **tree**. That is why a plain `CREATE INDEX` builds a B-tree in most relational databases.

> A hash index jumps straight to a key's bucket, so exact matches take one hop, but hashing scatters neighbouring keys, so ranges, sorting and prefix searches must scan everything. A B+ tree takes a few hops for an exact match and also serves ranges and order by walking its sorted leaves, so it is the default.
