**Counting sort** sorts small whole numbers without ever comparing two of them. It counts how many times each value appears, then writes the values back in order.

Why care: interviewers ask "can you sort faster than O(n log n)?". Sorts that compare pairs of items cannot, but counting sort does not compare, so it can.

**The rule.** Every value must be a whole number in a known range, say `0` to `k-1`. Make a **count array** of `k` zeros, where slot `v` stands for the value `v`.

```python
def counting_sort(a, k):          # every value is in 0..k-1
    counts = [0] * k
    for x in a:                   # pass 1: tally
        counts[x] += 1
    out = []
    for v in range(k):            # pass 2: rewrite in order
        out.extend([v] * counts[v])
    return out

print(counting_sort([3, 1, 2, 3, 0, 1, 3], 4))
# [0, 1, 1, 2, 3, 3, 3]
```

**Why it works.** Pass 1 visits each item once and adds 1 to its slot. Afterwards `counts` is `[1, 2, 1, 3]`: one 0, two 1s, one 2, three 3s. Pass 2 walks the slots from smallest to largest, so the values come out already sorted. The value itself is the index, so it lands in the right place with no comparison at all.

**Cost.** The tally is O(n), walking the `k` slots is O(k), and writing the output is O(n). That is **O(n + k) time** and O(k) extra space for the counts, plus the output list.

**When not to use it.** The range `k` matters as much as `n`. Sorting just `[3, 1000000]` would need a million slots that are almost all zero. Counting sort also needs keys that map to small integers, such as ages, exam scores or letters. For large ranges, floats or arbitrary strings, use a normal O(n log n) sort.

> "Counting sort tallies each value into a count array indexed by the value, then writes each value out as many times as it was counted. No comparisons, O(n + k) time and O(k) space, so it wins only when the range k is small compared with n."
