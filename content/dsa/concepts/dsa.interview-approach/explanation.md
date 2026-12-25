When you meet a problem you have never seen, don't hunt for a clever trick straight away. Follow a fixed routine: **clarify, example, brute force, find the waste, optimize, code and test**, and say the cost (in Big-O) at every stage.

Why care: interviewers grade how you think, not only the final code. Reasoning out loud from a slow correct answer to a fast one beats a silent guess.

**The routine on a real problem.** *Two Sum*: given a list `nums` and a number `target`, return the indices of two numbers that add up to `target`.

1. **Clarify.** Is there always exactly one answer? Can the same item be used twice? Is the list sorted? What if no pair exists?
2. **Example.** `nums = [3, 8, 2, 6]`, `target = 8`. By hand: 2 + 6 = 8, so the answer is indices 2 and 3.
3. **Brute force.** Try every pair with two nested loops. Correct, O(n²) time, O(1) extra space. Say it even if it is slow.
4. **Find the waste.** For each number x, the inner loop is searching for one specific value, `target - x`. It repeats that search from scratch every time.
5. **Optimize.** Remember what you have already seen, so each search is instant. A **hash map** (a lookup table that finds a key in about one step) from value to index does that:

```python
def two_sum(nums, target):
    seen = {}                       # value -> index
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return None

print(two_sum([3, 8, 2, 6], 8))     # [2, 3]
```

Now it is one pass: O(n) time, O(n) space. Name the trade: more memory for less time.

6. **Code and test.** Trace your example through the code, then try edge cases: no pair, duplicates such as `[4, 4]` with target 8, the smallest possible input.

**Where the waste usually hides.** Repeated searching (fix: a hash map or sorting plus binary search), recomputing the same sums (fix: running totals), re-solving the same smaller problem (fix: store answers). Spotting repeated work is the skill.

> "I clarify the inputs, work a small example, state a brute force with its complexity, find the repeated work, remove it with a better structure, then code and test edge cases, saying the time and space at each step."
