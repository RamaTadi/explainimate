A cache is small and fast, so it fills up. When it is full and a new item arrives, something must go. **Eviction** means removing an item to make room, and the **eviction policy** is the rule that picks which one.

Why care: "What happens when the cache is full?" and "LRU vs LFU?" are among the first caching questions. A good policy keeps the items you will ask for again, so more requests are **hits** (answered from the cache).

**The three common policies.**

- **LRU (least recently used):** throw out the item that has gone the longest without being used. Bet: what you used recently, you will use again soon.
- **LFU (least frequently used):** count how often each item is used, and throw out the one with the lowest count. Bet: popular items stay popular.
- **FIFO (first in, first out):** throw out the item that arrived first, like a queue. It ignores how the items are used.

**One example, three answers.** The cache has room for 3 items. The requests are `A B B C A`, then `D` arrives and the cache is full:

- FIFO evicts **A**: it came in first, even though it was just used.
- LRU evicts **B**: A was used a moment ago, C just before that, so B has waited longest.
- LFU evicts **C**: it was used once; A and B were used twice.

**LRU in a few lines of Python.** An ordered dictionary keeps keys in order of use: move a key to the end when it is used, and drop the one at the front when the cache is too big.

```python
from collections import OrderedDict
cache = OrderedDict()

def get(key):
    if key in cache:
        cache.move_to_end(key)       # most recently used
        return cache[key]

def put(key, value, capacity=3):
    cache[key] = value
    cache.move_to_end(key)
    if len(cache) > capacity:
        cache.popitem(last=False)    # drop least recently used
```

**Which to pick.** LRU is the usual default: what is popular changes over time, and LRU adapts quickly. LFU suits a stable set of favourites, but it is slow to forget items that *used to* be popular. FIFO is the simplest and usually the weakest.

> When the cache is full, the eviction policy picks what to remove. LRU drops the item unused for the longest, LFU the one used least often, FIFO the oldest. LRU is the common default because it adapts as popularity shifts.
