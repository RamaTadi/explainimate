The **median** is the middle value once the numbers are sorted; with an even count it is the average of the two middle ones. The **two-heaps** pattern keeps it ready while numbers arrive one at a time.

Why care: "find the median of a data stream" is a classic harder interview question.

**Keeping everything sorted is wasteful**: each insert into a sorted list shifts O(n) items. The median only needs the **middle** of the data.

**Split the numbers into two halves.**
- `low`: the smaller half, kept in a **max-heap**, so its top is the largest of the small numbers.
- `high`: the larger half, kept in a **min-heap**, so its top is the smallest of the big numbers.

Two rules: every value in `low` is at most every value in `high`, and `low` has the same size as `high` or one more. So the tops sit at the middle: the median is `low`'s top, or the average of both tops when sizes are equal.

```python
import heapq

class MedianFinder:
    def __init__(self):
        self.low = []    # max-heap of the smaller half, stored negated
        self.high = []   # min-heap of the larger half

    def add(self, x):
        heapq.heappush(self.low, -x)                         # 1. into low
        heapq.heappush(self.high, -heapq.heappop(self.low))  # 2. low's largest moves up
        if len(self.high) > len(self.low):                   # 3. keep low >= high in size
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def median(self):
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2

m = MedianFinder()
for x in [5, 15, 1, 3, 8, 7]:
    m.add(x)
    print(m.median())   # 5, 10.0, 5, 4.0, 5, 6.0
```

`heapq` is a min-heap only, so `low` stores negated values.

**Why the steps work.** Every new number enters `low`, then `low`'s largest moves to `high`, so nothing in `low` is bigger than anything in `high`. Step 3 moves one value back if `high` grew too big, restoring the size rule.

After 5, 15, 1 and 3, `low` holds {1, 3} and `high` holds {5, 15}: median (3 + 5) / 2 = 4.

**Cost.** Each `add` does a few heap pushes and pops: **O(log n)**. `median` reads two tops: **O(1)**. Space is O(n).

> "Keep the smaller half in a max-heap and the larger half in a min-heap, balanced so the lower half has equal or one more. Route each number through low into high, rebalance, and read the median from the tops: O(log n) add, O(1) median."
