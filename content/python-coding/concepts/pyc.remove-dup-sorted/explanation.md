**Problem.** The list is already sorted. Keep one copy of each value at the front of **the same list** and return how many you kept.

| input | returns | first 3 slots |
|---|---|---|
| `[2, 2, 5, 5, 5, 8]` | `3` | `[2, 5, 8]` |

```python
def remove_duplicates(nums):
    if not nums:
        return 0
    w = 1
    for r in range(1, len(nums)):
        if nums[r] != nums[w - 1]:
            nums[w] = nums[r]
            w += 1
    return w

nums = [2, 2, 5, 5, 5, 8]
k = remove_duplicates(nums)
print(k, nums[:k])   # 3 [2, 5, 8]
```

**The idea.** Use two indexes. The **reader** `r` looks at every value. The **writer** `w` marks the slot for the next value we keep. Because the list is sorted, equal values are neighbours, so a duplicate always equals the last kept value, `nums[w - 1]`. A different value is new: copy it to slot `w` and move `w` one step.

An empty list has no first value to keep, so it is handled on its own.

**In place** means changing the given list instead of building another one. The only extra memory is two numbers, which is O(1) space. The reader makes one pass, so the time is O(n) for n values.

**Trap: the rest of the list.** The full list ends as `[2, 5, 8, 5, 5, 8]`. Slots from `w` onwards still hold old values. The answer is only `nums[:w]`, which is why the function returns `w`.

**Listed in public interview-prep sources:** Infosys; data engineer, data scientist, data analyst roles. Sources: [datacamp.com](https://datacamp.com/blog/top-python-interview-questions-and-answers), [internshala.com](https://internshala.com/blog/infosys-coding-interview-questions-and-answers/).

> "The list is sorted, so duplicates are neighbours. A reader scans every value, and a writer marks where the next new value goes. I copy a value only when it differs from the last one I kept. That is O(n) time and O(1) extra space."
