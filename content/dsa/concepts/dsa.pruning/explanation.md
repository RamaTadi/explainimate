**Pruning** means cutting off a branch of a backtracking search as soon as you can prove it will never reach an answer. The branch's whole subtree is then never explored.

Why care: "how can you speed up backtracking?" is the natural follow-up to any backtracking answer, and good pruning is often the difference between a solution that finishes and one that times out.

**Example.** Pick numbers from `[2, 3, 4, 5]`, each at most once, so that they add up to 7.

```python
nums, target = [2, 3, 4, 5], 7     # sorted
answers = []

def search(start, total, path):
    if total == target:
        answers.append(path[:])
    for i in range(start, len(nums)):
        if total + nums[i] > target:
            break                  # prune: too big already
        path.append(nums[i])
        search(i + 1, total + nums[i], path)
        path.pop()

search(0, 0, [])
print(answers)   # [[2, 5], [3, 4]]
```

Each call loops over the numbers after the last one chosen, so every combination appears once.

**Without the check**, the search visits every combination: **16 calls**, including hopeless ones like 2 + 3 + 4 = 9 and everything that extends them.

**With the check**, the moment `total + nums[i]` passes 7, adding more can only make the sum bigger, because all the numbers are positive. That branch can never work, so we skip it. The search makes **9 calls** and finds the same two answers.

**Why `break` and not `continue`.** The list is **sorted**, so every number after `nums[i]` is even bigger. If `nums[i]` is too big, all the rest are too, and one failed check cuts all the remaining options at once. That is why many backtracking solutions start with `nums.sort()`.

**Good pruning checks** are cheap and always correct:
- **Over budget**: the sum, length or cost already exceeds the limit.
- **Rule already broken**: e.g. two queens attacking each other.
- **Cannot finish**: not enough items left to fill the remaining slots.

Pruning does not change the worst-case Big-O, which is still exponential, but it often removes most of the tree. A cut near the root saves far more than a cut near the leaves.

> "Pruning returns early from a branch that provably cannot lead to an answer, such as a sum already over the target. Sorting first lets one failed check break out of the whole loop. Same answers, far fewer calls."
