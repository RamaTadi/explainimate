A **difference array** lets you "add v to every item from index `l` to `r`" with just **two writes**, however long the range is. After all the updates, one prefix-sum pass gives the final array.

Why care: problems like "apply many range increments" or "how many bookings cover each day" time out if every update loops over its range. That is O(n) per update, O(n · q) for q updates.

**Mark only the edges.** Keep an array `d` of n + 1 zeros. For an update, write `+v` where the range starts and `-v` just after it ends:

```python
n = 6
d = [0] * (n + 1)          # one extra slot past the end
for l, r, v in [(1, 3, 2), (2, 5, 3), (0, 1, 1)]:
    d[l] += v               # the range starts here
    d[r + 1] -= v           # and stops just after r
print(d)                    # [1, 2, 2, 0, -2, 0, -3]

final, total = [], 0
for i in range(n):          # running total = prefix sum
    total += d[i]
    final.append(total)
print(final)                # [1, 3, 5, 5, 3, 3]
```

**Why the running total works.** Walk left to right adding up `d`. The `+v` at `l` raises the running total by v from `l` onwards. The `-v` at `r + 1` lowers it by v again right after the range. So exactly the items `l..r` end up v higher. Several updates simply add together.

The extra slot at index n is there so an update that runs to the last item still has a place for its `-v`.

**The cost.** Each update is O(1). The final pass is O(n). Total: **O(n + q)** instead of O(n · q).

**Difference array vs prefix sum.** They are opposites. A **prefix sum** makes range *reads* fast on an array that does not change. A **difference array** makes range *writes* fast when you only need the values after all the writes. Taking the prefix sum of a difference array gives back the original values.

> "For each range update I add v at l and subtract v at r + 1, which is O(1). One prefix-sum pass at the end restores the values, so q updates cost O(n + q)."
