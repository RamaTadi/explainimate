The same algorithm can take a different number of steps on two inputs of the **same size**. The **best case** is the luckiest input, the **worst case** is the unluckiest, and the **average case** is what you expect on typical inputs.

Why care: "what is the difference between best, average and worst case?" and "what is the worst case of linear search?" are standard fresher questions, and they test whether you know which number to quote.

**Example: linear search.** Linear search checks the items one by one from the front until it finds the target:

```python
def find(a, target):
    for i in range(len(a)):
        if a[i] == target:
            return i
    return -1          # not found

a = [7, 3, 9, 4, 8, 1, 6, 2]   # n = 8
find(a, 7)   # 1 comparison: first item
find(a, 8)   # 5 comparisons: middle
find(a, 5)   # 8 comparisons: not there, checks everything
```

**The three cases** for `n` items:

- **Best case:** the target is first. 1 comparison, whatever `n` is: **O(1)**.
- **Average case:** if the target is equally likely to be at any position, the average is `(1 + 2 + … + n) / n = (n + 1) / 2`. For 8 items that is 4.5. About half the list is still proportional to `n`: **O(n)**.
- **Worst case:** the target is last or missing. All `n` items are checked: **O(n)**.

**Which one to quote.** Use the **worst case** unless asked otherwise. It is a **guarantee**: no input of size `n` can be slower. The best case says almost nothing, because nearly every algorithm is fast on its luckiest input. The average case matters when it differs a lot from the worst case. A hash map, for example, is O(1) on average but O(n) in its rare worst case.

**Cases are not Big-O.** A case picks **which input** you are talking about. Big-O then describes how that case's step count grows. So "the best case of linear search is O(1)" is a correct sentence, and "Big-O means worst case" is a common mix-up.

> "Best, average and worst case are the step counts on the luckiest, typical and unluckiest inputs of size n. Linear search is O(1) best case, target first, and O(n) on average and in the worst case, target last or absent. I quote the worst case because it is a guarantee."
