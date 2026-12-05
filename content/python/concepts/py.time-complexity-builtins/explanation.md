**Time complexity** describes how the work an operation does grows as the collection gets bigger. Some operations take the same time on 10 items or 10 million. Others get slower with every item you add.

Why care: picking a list where a set belongs can turn a one-second job into an hour. "What does `in` cost on a list vs a set?" is a standard interview question.

**Big-O in one minute.** Let **n** be the number of items.
- **O(1)**, "constant time": about the same number of steps whatever n is.
- **O(n)**, "linear time": the steps grow in step with n. Twice the items, twice the work.

```python
nums = list(range(1_000_000))
fast = set(nums)

999_999 in nums   # checks up to a million items: O(n)
999_999 in fast   # jumps straight to one slot: O(1)
```

**Why a list search is slow.** A list keeps items in order, and nothing tells Python where a value is. So `x in nums` compares `x` with the first item, then the second, and so on. If `x` is at the end, or missing, that is n comparisons.

**Why a set or dict is fast.** A set computes the **hash** of `x`: a number worked out from the value that says which slot it belongs in. Python looks in that one slot and is done. Dict keys work the same way. This is O(1) **on average**; it stays fast however big the set grows.

**The ends of a list.**
- `append(x)` writes after the last item: O(1).
- `insert(0, x)` puts `x` at the front, so **every** existing item shifts one place right: O(n). `pop(0)` shifts them all left: also O(n).
- Reading `nums[i]` by position is O(1): Python can go straight to it.

| Operation | list | set / dict |
|---|---|---|
| `x in ...` | O(n) | O(1) |
| add at the end / add | O(1) | O(1) |
| add or remove at the front | O(n) | — |
| get by position `[i]` | O(1) | — |

**Rules of thumb.** Checking membership many times? Build a set once. Need to add and remove at both ends? Use `collections.deque`, where both are O(1).

> "`in` on a list is O(n) because it scans item by item; on a set or dict it is O(1) on average because the hash points straight to a slot. `append` is O(1) but `insert(0, x)` is O(n) since everything shifts."
