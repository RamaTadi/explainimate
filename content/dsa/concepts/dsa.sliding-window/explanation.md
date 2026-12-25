A **variable-size sliding window** is a stretch of an array or string, from index `left` to index `right`, that grows and shrinks as you scan. It finds the best contiguous piece (a run of neighbouring items) in one pass.

Why care: "longest substring without repeating characters" and "smallest subarray with sum at least S" are classic interview problems. Checking every substring costs O(n²) or worse; the window costs O(n).

**The two moves.**
- **Expand:** move `right` one step forward to take in a new item.
- **Shrink:** while the window breaks the rule, move `left` forward to drop items from the front.

A fixed-size window always moves both ends together. Here the size changes: it grows while the rule holds and shrinks only as much as needed.

**Example: longest substring with no repeated letter.** The rule is "no letter appears twice". A hash set holds the letters inside the window, so checking for a repeat is O(1).

```python
def longest_unique(s):
    seen = set()
    left = best = 0
    for right, ch in enumerate(s):
        while ch in seen:            # rule broken: shrink
            seen.remove(s[left])
            left += 1
        seen.add(ch)                 # expand
        best = max(best, right - left + 1)
    return best

print(longest_unique("abcbde"))   # 4  ("cbde")
```

Trace: the window grows to `abc` (best 3). The second `b` breaks the rule, so `a` and the first `b` leave from the left, leaving `cb`. Then `d` and `e` join: `cbde`, length 4.

**Why it is O(n).** There is a `while` inside the `for`, but neither index ever moves backwards. `right` moves n times and `left` moves at most n times in total. Every item enters the window once and leaves at most once, so the total work is O(n).

**The template.** Expand with `right`; while the window is invalid, shrink with `left`; then record the answer. The window length is `right - left + 1`. For "longest" problems, update the answer after shrinking back to a valid window.

> "A sliding window keeps two indices that only move forward. Right expands the window; when a rule breaks, left shrinks it until the rule holds. Each item enters and leaves once, so it is O(n)."
