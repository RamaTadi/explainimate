"Show the top 10 trending hashtags" sounds simple: count every hashtag, sort, take ten. The items that appear far more often than the rest are called **heavy hitters**. The trouble is scale. A stream of billions of events contains hundreds of millions of distinct hashtags, and an exact counter for each one needs memory that keeps growing.

**Option 1: count exactly, in pieces.** Events flow through a message queue to several counting workers, each owning a share of the hashtags. Every minute each worker sends its local top-k to one merger, which combines them. This is exact but needs memory for every distinct item.

**Option 2: count approximately in fixed memory.** A **count-min sketch** is a small grid of counters, say 3 rows of 5 (real sketches are far wider). Each row has its own hash function, which turns an item into a column number. When an event arrives, add 1 to one counter in every row:

```text
"cat" -> row 1 col 1, row 2 col 3, row 3 col 0   (each +1)
```

Different items can land on the same counter, a **collision**, so a counter may include other items' counts too. Collisions only ever add. So each of an item's counters is at least its true count, and the **smallest** of them is the best estimate:

```text
cat's counters: 6, 2, 2   ->  estimate = min = 2   (true count 2)
```

The sketch can overcount, never undercount, and it stays the same size however many items arrive.

**Keeping the leaders: a min-heap of size k.** A sketch answers "how many times did X appear?" but cannot list the top items by itself. Alongside it, keep a **min-heap**: a structure that always has its smallest entry at the top, here holding at most k items. After each event, read the item's estimate. If the item is already in the heap, update it. If the heap is not full, add it. Otherwise compare with the heap's smallest entry: if the new estimate is bigger, evict the smallest and insert the new item.

**Trade-off.** Exact counting gives exact answers at a memory cost that grows with distinct items. The sketch gives near-correct answers in fixed memory, fine for "trending" where small errors do not matter.

> For top-k over a huge stream, count every item in a count-min sketch (fixed memory, may overcount, never undercounts) and keep a size-k min-heap of leaders: a new estimate bigger than the heap's smallest replaces it. If exact counts matter, shard exact counters and merge local top-k lists.
