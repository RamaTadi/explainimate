**Problem.** A **cache** is a small, fast store for values you may need again. Build one that holds at most `capacity` keys. When it is over the limit, remove the **least recently used** (LRU) key: the one whose last use is longest ago. `get` and `put` must each take constant time, O(1).

| call (capacity 3) | result |
|---|---|
| `put a, b, c` | full |
| `get("a")` | `1`, and a is now the newest |
| `put("d", 4)` | removes b |
| `get("b")` | `-1` (not there) |

```python
from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)
```

**The idea.** An `OrderedDict` is a dictionary that also keeps its keys in a line and can move a key to the end of it quickly. Treat the front as "oldest" and the end as "newest". Every `get` and every `put` moves its key to the end. So the key at the front is always the least recently used, and `popitem(last=False)` removes exactly that one.

Finding a key, moving it and removing the front key are all O(1).

**Trap: forgetting `move_to_end` in `put`.** Giving an existing key a new value does **not** change its place in the line. Without the move, a key you have just updated can be the next one thrown out.

**Listed in public interview-prep sources:** data engineer, data scientist roles. Sources: [datacamp.com](https://datacamp.com/blog/top-python-interview-questions-and-answers), [internshala.com](https://internshala.com/blog/?p=25981).

> "I use an ordered dictionary with the oldest key at the front. Every get or put moves its key to the end, and when I am over capacity I pop the front. All of that is O(1)."
