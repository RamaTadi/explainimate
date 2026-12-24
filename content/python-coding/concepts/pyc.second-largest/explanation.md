**Problem.** Return the largest and the second-largest **different** values of a list.

| input | expected output |
|---|---|
| `[12, 30, 7, 25, 30]` | `(30, 25)` |

```python
def top_two(nums):
    first = second = float("-inf")
    for x in nums:
        if x > first:
            first, second = x, first
        elif second < x < first:
            second = x
    return first, second

print(top_two([12, 30, 7, 25, 30]))   # (30, 25)
```

**The idea.** Remember the best two values so far. Both start at `float("-inf")`, minus infinity, which is smaller than any other number.

- If `x` beats `first`, it takes first place and the old first moves down to `second`. The line `first, second = x, first` does both at once.
- If `x` lies strictly between the two, it only replaces `second`.
- Anything else changes nothing. That includes a repeated 30, because it is equal to `first`, not smaller.

**Trap: `sorted(nums)[-2]`.** It takes the item before the last in sorted order. Here that is 30 again, because 30 appears twice. `sorted(set(nums))[-2]` fixes this, since a set keeps one copy of each value. But sorting costs O(n log n) time, and the loop needs only one O(n) pass.

**Ask about the edge case.** `[9, 9, 9]` has no second value. This function then returns `(9, -inf)`, so agree with the interviewer on what they would like to get instead.

**Listed in public interview-prep sources:** Infosys; data engineer, data analyst roles. Sources: [educative.io](https://www.educative.io/blog/infosys-coding-interview-questions), [internshala.com](https://internshala.com/blog/?p=25981).

> "I keep the largest and second-largest in one pass. A new maximum pushes the old one down to second, and a value strictly between them replaces second, so repeats are ignored. That is O(n) time and O(1) space."
