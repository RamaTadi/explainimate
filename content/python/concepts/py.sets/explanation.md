A **set** is a collection where every item appears **at most once** and there is no order. Think of a dict that has keys but no values.

Why care: sets remove duplicates in one step, answer "is this item here?" fast, and compare two groups ("who is in both?") in one operator. "Set vs list?" is a common first question.

```python
nums = [3, 1, 3, 2, 1]
s = set(nums)
print(s)          # {1, 2, 3}   duplicates gone
print(2 in s)     # True        fast lookup
s.add(3)          # already there: nothing changes
```

**Why it works.** A set stores its items the same way a dict stores its keys: Python turns each item into a number, a **hash**, that says where to file it. To add an item, Python checks that spot first; if an equal item is already there, nothing is added. To test `x in s`, it jumps straight to the spot instead of scanning every item like a list does. The same rule as dict keys follows: items must be unchangeable values such as numbers, strings or tuples, so `{[1, 2]}` raises a `TypeError`.

**Set operations** compare two sets like overlapping circles:

```python
a = {1, 2, 3, 4}
b = {3, 4, 5}
a | b    # {1, 2, 3, 4, 5}  union: in either
a & b    # {3, 4}           intersection: in both
a - b    # {1, 2}           difference: in a, not in b
a ^ b    # {1, 2, 5}        in exactly one
```

**Set vs list.** Use a list when order matters or duplicates are meaningful (a queue of jobs, a playlist). Use a set when you only care **whether** something is present (visited pages, allowed users), especially when you check membership often on many items.

**Two gotchas.** `{}` is an empty **dict**; write `set()` for an empty set. And `set(nums)` forgets the original order. To remove duplicates **and keep order**, use `list(dict.fromkeys(nums))`, which gives `[3, 1, 2]`, because dict keys are unique and remember insertion order.

> "A set holds unique, unordered items stored by hash like dict keys, so duplicates vanish and `in` is fast. Use `|`, `&`, `-` and `^` for union, intersection, difference and symmetric difference. To dedupe keeping order, use `dict.fromkeys`."
