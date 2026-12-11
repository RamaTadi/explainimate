A **monotonic stack** is a stack whose values are always kept in order, for example decreasing from bottom to top. It answers "what is the next bigger number to the right of each item?" for a whole array in one pass.

Why care: "next greater element" and "daily temperatures" (how many days until a warmer day) are common interview problems, and the brute-force answer is O(n²).

**The problem.** For `[2, 1, 5, 3, 4]`, the next greater element of each number is `[5, 5, -1, 4, -1]`. Nothing to the right of 5 or 4 is bigger, so they get -1.

**The idea.** Scan left to right and keep a stack of the indices still **waiting** for their answer. When a new number arrives, every waiting number smaller than it has just found its answer. Those smaller ones are all on top, so pop them one by one, then push the new index.

```python
def next_greater(nums):
    ans = [-1] * len(nums)
    stack = []                     # indices still waiting
    for i, x in enumerate(nums):
        while stack and nums[stack[-1]] < x:
            ans[stack.pop()] = x   # x is their next greater
        stack.append(i)
    return ans

print(next_greater([2, 1, 5, 3, 4]))   # [5, 5, -1, 4, -1]
```

Trace: push 2, push 1. 5 pops 1 and 2 (both get 5), then waits. 3 waits on top of 5. 4 pops 3 (gets 4) but stops at 5. Indices left at the end keep -1.

**Why the stack stays ordered.** A number is pushed only after every smaller top is gone, so values on the stack always decrease from bottom to top. That ordering is what "monotonic" means, and it is why the smaller items are always on top, ready to pop.

**Why it is O(n).** A `while` inside a `for` looks like O(n²), but each index is pushed once and popped at most once. Over the whole scan there are at most n pops, so the total work is O(n).

**Store indices, not values.** With indices you can also compute distances. For daily temperatures, the answer for a popped day j is `i - j`.

> "I keep a stack of indices with decreasing values. Each new element pops all smaller tops and is their next greater element. Every index is pushed and popped at most once, so it is O(n)."
