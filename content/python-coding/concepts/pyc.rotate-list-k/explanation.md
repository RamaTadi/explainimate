**Problem.** Move every item of a list k places to the right. Items that fall off the end come back at the front. k can be larger than the list.

| items | k | expected output |
|---|---|---|
| `[10, 20, 30, 40, 50, 60]` | 2 | `[50, 60, 10, 20, 30, 40]` |
| `[10, 20, 30, 40, 50, 60]` | 8 | `[50, 60, 10, 20, 30, 40]` |

```python
def rotate_right(items, k):
    if not items:
        return []
    k = k % len(items)
    cut = len(items) - k
    return items[cut:] + items[:cut]

print(rotate_right([10, 20, 30, 40, 50, 60], 8))
# [50, 60, 10, 20, 30, 40]
```

**The idea.** Two observations make this short.

1. **Full turns change nothing.** After 6 single steps a list of 6 is back where it started. So 8 steps are the same as 2. `%` gives the remainder of a division, and `8 % 6` is 2.
2. **Rotating is cutting and swapping.** The last k items move to the front, in the same order. Cut the list k items before the end, then put the second part first.

A **slice** copies a part of a list: `items[cut:]` runs from position `cut` to the end, and `items[:cut]` is everything before it.

An empty list is handled first, because `k % 0` would raise a `ZeroDivisionError`.

**Trap: slicing without the `%`.** The short version `items[-k:] + items[:-k]` is right for small k. With a k larger than the list it quietly does nothing:

```python
items, k = [10, 20, 30, 40, 50, 60], 8
print(items[-k:] + items[:-k])
# [10, 20, 30, 40, 50, 60]
```

A slice that reaches past the start does not fail. `items[-8:]` is simply the whole list, and `items[:-8]` is empty.

**Alternative.** Move the last item to the front k times with `items.insert(0, items.pop())`. Every insert shifts the whole list, so this takes O(n × k) time.

**Cost.** Each item is copied once: O(n) time and O(n) extra space for n items.

> "I reduce k with k % n, because full turns change nothing. Then I cut the list k items before the end and swap the two parts with slices. That is O(n) time and O(n) space."
