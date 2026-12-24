**Problem.** You get a list of numbers and many queries. Each query `(lo, hi)` asks for the sum from position `lo` to position `hi`, both included. Answer all of them quickly.

Input: `nums = [5, 2, 7, 3, 6, 1]`

| query | numbers | answer |
|---|---|---|
| `(1, 3)` | 2 + 7 + 3 | 12 |
| `(0, 4)` | 5 + 2 + 7 + 3 + 6 | 23 |
| `(2, 5)` | 7 + 3 + 6 + 1 | 17 |

```python
def range_sums(nums, queries):
    prefix = [0]
    for x in nums:
        prefix.append(prefix[-1] + x)
    out = []
    for lo, hi in queries:
        out.append(prefix[hi + 1] - prefix[lo])
    return out

print(range_sums([5, 2, 7, 3, 6, 1], [(1, 3), (0, 4), (2, 5)]))
# [12, 23, 17]
```

**The idea.** A **prefix sum** is a running total from the start of the list. `prefix[i]` is the sum of the first `i` numbers. Here `prefix` is `[0, 5, 7, 14, 17, 23, 24]`. A range is one running total minus another: everything up to `hi`, minus everything before `lo`. For `(1, 3)` that is 17 - 5 = 12.

**Why the word "many" matters.** Calling `sum(nums[lo:hi + 1])` is fine for one query. With n numbers and q queries it can take n × q steps, because overlapping ranges are added again and again. The prefix list costs n steps once, then one subtraction per query: **O(n + q)**. For a million numbers and a million queries, that is about two million steps instead of up to a million million.

**Trap: off by one.** `prefix[hi]` stops **before** position `hi`. For `(1, 3)` it gives 14 - 5 = 9, which misses the last number, 3. Because `prefix` starts with an extra 0, the total that includes position `hi` is at `hi + 1`.

**Listed in public interview-prep sources:** Infosys; data scientist roles. Sources: [educative.io](https://www.educative.io/blog/infosys-coding-interview-questions).

> "I build prefix sums once in O(n). Each query is then prefix[hi + 1] minus prefix[lo], so q queries cost O(n + q) instead of O(n × q)."
