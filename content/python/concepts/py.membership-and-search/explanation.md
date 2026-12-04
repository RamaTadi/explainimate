Three small tools answer "is it there, where, and how many times?": `in`, `.index()` and `.count()`.

Why care: they are everywhere in real code, and "why is `x in set` faster than `x in list`?" is a favourite first interview question.

```python
nums = [4, 8, 15, 16, 23, 42, 15]

print(23 in nums)        # True
print(99 in nums)        # False
print(nums.index(15))    # 2    first match only
print(nums.count(15))    # 2
nums.index(99)           # ValueError: 99 is not in list
```

**`in`** works on any collection: lists, tuples, sets, dicts (it checks the **keys**) and strings (it checks for a **substring**: `"ell" in "hello"` is `True`).

**`index`** returns the position of the **first** match. If the item is missing it raises a `ValueError`, so check with `in` first, or catch the error, when the item might be absent.

**`count`** returns how many items are equal to the value. It returns 0, not an error, when there are none.

**Why a set is faster.** A list has no idea where an item might be, so `x in nums` compares `x` with each item from the left until one is equal. Finding the last item, or proving an item is **missing**, means checking every item; a list ten times longer takes about ten times longer. A set (and a dict's keys) files each item at a spot chosen by its **hash**, a number Python computes from the value. `x in s` computes the hash of `x`, jumps to that spot and checks only what is there. The time stays about the same however big the set grows.

**Rule of thumb.** One check on a short list is fine. But if you test membership many times against a large collection, for example "have I seen this ID before?" inside a loop, build a set once and test against the set. `index` and `count` only exist on sequences such as lists, tuples and strings, because a set has no positions.

> "`in` tests membership, `index` returns the first position or raises ValueError, `count` counts matches. On a list `in` scans item by item, so its time grows with the length; a set or dict hashes the value and jumps straight to its spot, so lookups stay fast."
