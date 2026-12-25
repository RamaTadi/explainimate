**Kadane's algorithm** finds the largest sum of a **contiguous subarray** (a run of neighbouring items) in a single pass.

Why care: "maximum subarray sum" is one of the most asked array questions. Trying every start and end is O(n²); Kadane is O(n) with O(1) extra space.

**The question at each index.** Instead of asking "what is the best subarray anywhere?", ask a smaller question at every position: "what is the best sum of a subarray that **ends here**?" Call it `cur`. There are only two choices:
- **extend** the best run that ended at the previous index: `cur + x`, or
- **start fresh** at this item: `x`.

So `cur = max(x, cur + x)`. The overall answer, `best`, is the largest `cur` seen anywhere.

```python
def max_subarray(a):
    cur = best = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)    # extend or start fresh
        best = max(best, cur)
    return best

print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))   # 6
```

**Why restarting is right.** If the run so far has a negative sum, carrying it along can only make every later sum smaller. Dropping it and starting at the current item is always at least as good. A positive run, on the other hand, always helps, even if it contains some negative items.

Trace: `cur` goes -2, 1, -2, 4, 3, 5, 6, 1, 5. It restarts at 1 (because -2 + 1 is worse than 1 alone) and again at 4. The best value, 6, comes from `[4, -1, 2, 1]`.

**Start with the first item, not 0.** If every number is negative, such as `[-3, -1, -2]`, the answer is -1, the largest single item. Starting `cur` and `best` at 0 would wrongly return 0, the sum of an empty subarray.

**Cost.** Each item is looked at once with two `max` calls: O(n) time. Only two numbers are kept: O(1) space.

> "I track the best sum of a subarray ending at each index: either extend the previous run or start fresh, whichever is bigger. The answer is the largest of those. O(n) time, O(1) space."
