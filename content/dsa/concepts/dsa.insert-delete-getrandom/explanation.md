The task: build a set with `insert(x)`, `remove(x)` and `get_random()`, where every operation is O(1) and `get_random` returns each stored value with equal chance. The answer pairs an **array** with a **hash map**.

Why care: it is a popular design question, and the remove trick is reused in many other problems.

**Why one structure is not enough.**
- A hash map (or set) inserts and removes in O(1). But its keys have no numbered positions, so choosing one at random means listing all keys first: O(n).
- An array with no gaps makes random choice easy: pick a random index from 0 to n - 1, O(1). But removing from the middle shifts every later item left: O(n).

**Combine them.** Keep the values in an array `items`, and a map `pos` from each value to its index.

```python
import random

class RandomizedSet:
    def __init__(self):
        self.items = []          # values, packed with no gaps
        self.pos = {}            # value -> its index in items

    def insert(self, x):
        if x in self.pos:
            return False
        self.pos[x] = len(self.items)
        self.items.append(x)
        return True

    def remove(self, x):
        if x not in self.pos:
            return False
        i, last = self.pos[x], self.items[-1]
        self.items[i] = last         # move the last value into the hole
        self.pos[last] = i
        self.items.pop()             # popping the end moves nothing
        del self.pos[x]
        return True

    def get_random(self):
        return random.choice(self.items)
```

With `items = ["a", "b", "c", "d"]`, `remove("b")` copies `"d"` into index 1, records `pos["d"] = 1`, pops the end and deletes `"b"`. Now `items = ["a", "d", "c"]`.

**Why the swap is allowed.** A set has no order, so moving the last value into the hole changes nothing that matters. What matters is that the array stays **packed**, with no gaps, so every index from 0 to n - 1 holds a value and a random index is a fair pick.

If `x` is itself the last value, it is copied onto its own slot and popped, which still works.

> "A hash map alone can't pick a random key in O(1), and an array alone can't delete in O(1). I keep both: values in an array, value-to-index in a map. To remove, I move the last value into the hole, update its index, and pop the end."
