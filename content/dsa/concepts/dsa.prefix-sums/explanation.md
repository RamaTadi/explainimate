A **prefix sum** array stores running totals: entry `P[i]` is the sum of the first `i` items. Once you have it, the sum of any range of the array is one subtraction.

Why care: "range sum query" is a classic interview warm-up, and prefix sums are the building block behind many array problems. Without them, each query loops over the range: O(n) per query.

**Build it once.** Start with `P[0] = 0`, the sum of nothing. Each next entry adds one more item: `P[i+1] = P[i] + a[i]`. One pass, O(n).

```python
a = [3, 1, 4, 1, 5, 9]
P = [0]
for x in a:
    P.append(P[-1] + x)
print(P)              # [0, 3, 4, 8, 9, 14, 23]

def range_sum(l, r):  # sum of a[l..r], both ends included
    return P[r + 1] - P[l]

print(range_sum(2, 4))  # 10  (4 + 1 + 5)
```

**Why the subtraction works.** `P[5] = 14` is the sum of `a[0..4]`. `P[2] = 4` is the sum of `a[0..1]`. Take the shorter total away from the longer one and only `a[2..4]` is left: `14 - 4 = 10`. In general, **sum(a[l..r]) = P[r+1] - P[l]**: everything up to `r`, minus everything before `l`.

**Why the leading 0.** A range that starts at index 0 has nothing before it, so `P[0]` must be 0. With it, `range_sum(0, 2) = P[3] - P[0] = 8` needs no special case.

**The cost.** Building is O(n) once, and every query after that is O(1). With q queries the total is **O(n + q)** instead of O(n · q). The extra memory is one array of n + 1 numbers.

**The catch.** This only works while the array does not change. Updating one item changes every later entry of `P`, which costs O(n) to rebuild.

> "A prefix array stores running totals with P[0] = 0. Built once in O(n), it gives any range sum as P[r+1] minus P[l] in O(1)."
