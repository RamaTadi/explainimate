**Radix sort** sorts whole numbers one digit at a time. Each pass drops the numbers into 10 **buckets**, one per digit 0 to 9, then collects the buckets in order. **Bucket sort** uses the same "distribute, then collect" idea, but splits values by range.

Why care: like counting sort, neither compares pairs of items, so both can beat O(n log n).

**Radix sort, step by step.** Sort `[52, 17, 33, 21, 48, 13]`:

- **Pass 1, ones digit.** Drop each number, left to right, into the bucket of its last digit. Collect buckets 0 to 9, each in arrival order: `[21, 52, 33, 13, 17, 48]`.
- **Pass 2, tens digit.** Do the same with the tens digit: `[13, 17, 21, 33, 48, 52]`. Sorted.

**Why it works.** A bucket keeps numbers in the order they arrived, so each pass is **stable**: numbers with the same digit keep their order from the previous pass. 13 and 17 tie on the tens digit, but pass 1 already put 13 first, and pass 2 keeps it there. So the last pass sorts by the biggest digit, and ties are already ordered by the smaller digits.

**Cost.** Each pass touches n numbers and 10 buckets. With d digits that is **O(d·(n + 10))**, close to linear when numbers have few digits.

**Bucket sort.** For values spread across a range, say decimals in [0, 1), make buckets by range: 0.0-0.2, 0.2-0.4, and so on. Drop each value into its bucket, sort each small bucket with any simple sort, then join the buckets in order:

```python
values = [0.42, 0.32, 0.73, 0.25, 0.47, 0.91]
buckets = [[] for _ in range(5)]
for x in values:
    buckets[int(x * 5)].append(x)     # 0.42 -> bucket 2
out = [x for b in buckets for x in sorted(b)]
print(out)  # [0.25, 0.32, 0.42, 0.47, 0.73, 0.91]
```

If values are **spread evenly**, each bucket holds only a few items and the sort is about O(n) on average. If they all land in one bucket, it is as slow as the sort used inside it.

> "Radix sort does one stable bucket pass per digit, ones digit first, so it costs O(d·(n + 10)) with no comparisons. Bucket sort splits values by range, sorts each bucket and joins them: about O(n) if the values are spread evenly."
