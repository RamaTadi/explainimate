**Linear search** finds a value by checking the items one at a time, from the first to the last, until it finds a match or runs out of items.

Why care: it is the simplest search and the baseline every faster search is compared with. "Linear vs binary search?" is a classic fresher question.

**Example.**

```python
def linear_search(a, target):
    for i in range(len(a)):
        if a[i] == target:
            return i          # found: its index
    return -1                 # checked everything: not there

a = [4, 9, 2, 7, 5]
print(linear_search(a, 7))   # 3   (checked 4, 9, 2, 7)
print(linear_search(a, 6))   # -1  (checked all 5)
```

**How it works.** A pointer `i` starts at index 0. At each step it compares `a[i]` with the target. A match ends the search at once and returns `i`. Otherwise `i` moves one cell to the right. If `i` passes the last cell, every item has been ruled out, so the function returns -1, a common way to say "not found".

**Cost.** In the worst case, the target is last or missing, and all n items are compared: **O(n) time**. The search keeps only the index `i`, so it uses **O(1) extra space**. Doubling the array doubles the worst-case work.

**Its strength: it assumes nothing.** The items can be in any order. It works on anything you can walk through one item at a time: a list, a linked list, the lines of a file. Faster searches need extra structure. **Binary search** needs the data sorted; a **hash set** needs building first.

**When to use it.**
- The data is unsorted, and you will search it once or only a few times.
- The data is small, so a few comparisons cost nothing.
- You need every match, not just one: the scan visits everything anyway.

If you will search the same large collection many times, pay once up front: sort it and use binary search, O(log n) per search, or load it into a hash set, O(1) on average per lookup.

> "Linear search checks each item in turn until it finds the target or reaches the end. It is O(n) time and O(1) space and works on unsorted data. For repeated searches on large data I'd sort once and binary search, or use a hash set."
