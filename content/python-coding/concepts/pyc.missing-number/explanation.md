**Problem.** A list should hold every whole number from 1 to n, but one is missing. The numbers are in any order and none repeats. Find the missing one.

| input | expected output |
|---|---|
| `[3, 7, 1, 2, 8, 4, 5]` | `6` |

```python
def missing_number(nums):
    n = len(nums) + 1
    expected = n * (n + 1) // 2
    return expected - sum(nums)

print(missing_number([3, 7, 1, 2, 8, 4, 5]))   # 6
```

**The idea.** You know what the complete list would add up to. The real list adds up to less, and the difference is exactly the missing number: 36 − 30 = 6.

**Where the formula comes from.** Pair the smallest number with the largest: 1 + 8, 2 + 7, 3 + 6, 4 + 5. Every pair makes 9, and there are 4 pairs, so the total is 36. In general, 1 + 2 + … + n = n × (n + 1) / 2. The `//` divides and gives a whole number.

`sum` reads the list once, so the time is O(n), and only two numbers are kept, so the extra memory is O(1).

**Trap: using `len(nums)` as n.** One number is missing, so the list is one shorter than n. Seven items means n is 8. With n = 7 the expected total would be 28, and the function would return −2.

**Alternatives.** Put the numbers in a set and test 1 to n one by one: also O(n) time, but it stores all the numbers. Or sort and look for the gap: slower, O(n log n).

**Listed in public interview-prep sources:** data engineer, data analyst roles. Sources: [internshala.com](https://internshala.com/blog/?p=25981), [datacamp.com](https://datacamp.com/blog/top-python-interview-questions-and-answers).

> "The numbers 1 to n should add up to n times n plus 1, over 2. I subtract the actual sum, and the difference is the missing number. One pass and constant memory."
