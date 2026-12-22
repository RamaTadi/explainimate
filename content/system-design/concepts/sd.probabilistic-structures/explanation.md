Some counting questions get too big to answer exactly. **Sketches** are small data structures that give a close answer using a tiny, fixed amount of memory, with an error you can predict.

**Why care:** "How many unique visitors today?" and "How often was each page viewed?" over billions of events are common design questions. Exact answers need memory that grows with the data.

**HyperLogLog: how many distinct items?** Hash each visitor id, so its bits look random. Count the zeros at the start of the hash and remember only the **longest run** seen so far. Illustrative 8-bit hashes:

```text
u1 -> 10110010   0 leading zeros
u2 -> 01101001   1
u3 -> 00101100   2
u1 -> 10110010   0   (same visitor, same hash: changes nothing)
u4 -> 00010111   3   longest run = 3  ->  about 2^3 = 8 visitors
```

Why it works: a hash that starts with k zeros turns up about once in every 2^k different values. So seeing a run of 3 suggests you have seen around 8 distinct ids. Repeat visits hash the same way, so duplicates are ignored for free.

One run is a very rough guess: 8 when the truth is 4. So HyperLogLog splits the hashes into thousands of small buckets, keeps a longest run per bucket and averages them. The result is about **1% error in a few kilobytes**, whether there are a thousand visitors or a billion. Sketches from different servers merge by taking the larger value per bucket.

**Count-min sketch: how often is each item seen?** Keep a small grid of counters: a few rows, each with its own hash function. Each event adds 1 to one counter in every row. To estimate an item's count, look at its counter in each row and take the **minimum**.

Different items can share a counter, which only ever adds extra counts. So the estimate can be too high, but **never too low**. The minimum picks the row with the fewest collisions. More columns mean fewer collisions.

**When to use them.** Dashboards, trending lists and abuse signals, where "about 1.2 million" is as good as the exact number. Not for billing or anything that must be exact.

> HyperLogLog estimates distinct counts from the longest run of leading zeros in hashes, about 1% error in kilobytes. A count-min sketch estimates frequencies as the minimum of a few hashed counters: it may overcount, never undercount.
