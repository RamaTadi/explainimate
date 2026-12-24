**Problem.** Place the numbers side by side so that together they form the largest possible number. Return it as text.

| input | expected output |
|---|---|
| `[5, 50, 56, 9]` | `"956550"` |

```python
from functools import cmp_to_key

def bigger_first(a, b):
    if a + b > b + a:
        return -1
    if a + b < b + a:
        return 1
    return 0

def largest_number(nums):
    s = [str(n) for n in nums]
    s.sort(key=cmp_to_key(bigger_first))
    return "".join(s)

print(largest_number([5, 50, 56, 9]))   # 956550
```

**The idea.** Take two of the numbers as text, `a` and `b`. There are only two ways to join them: `a + b` and `b + a`. Whichever is larger tells us who goes first. For 5 and 50 that is 550 against 505, so 5 goes before 50.

A function that compares two items is a **comparator**. It returns a negative number if `a` goes first, a positive number if `b` goes first, and 0 for a tie. `cmp_to_key` lets Python's sort use it. Both joined texts have the same length, so comparing them as text gives the same answer as comparing them as numbers.

Sorting n numbers takes about n log n comparisons.

**Trap: sorting from high to low.** As numbers, `[56, 50, 9, 5]` gives 565095. As text, `["9", "56", "50", "5"]` gives 956505: closer, but 5 and 50 are in the wrong order. Neither sort looks at what happens when two numbers are joined.

**Listed in public interview-prep sources:** Infosys; data analyst roles. Sources: [internshala.com](https://internshala.com/blog/infosys-coding-interview-questions-and-answers/).

> "I sort the numbers as text with a comparator: a goes before b if a + b is larger than b + a. Then I join them."
