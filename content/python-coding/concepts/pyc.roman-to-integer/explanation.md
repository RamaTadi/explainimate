**Problem.** Convert a valid Roman numeral, given as a string, to a whole number.

| input | expected output |
|---|---|
| `"CXCIV"` | `194` |

Each letter has a value: I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. Normally you add them up. But a smaller letter **before** a larger one is subtracted: `XC` is 100 − 10 = 90, and `IV` is 5 − 1 = 4.

```python
VALUES = {"I": 1, "V": 5, "X": 10, "L": 50,
          "C": 100, "D": 500, "M": 1000}

def roman_to_int(s):
    nums = [VALUES[ch] for ch in s]
    total = 0
    for n, right in zip(nums, nums[1:] + [0]):
        if n < right:
            total -= n
        else:
            total += n
    return total

print(roman_to_int("CXCIV"))   # 194
```

**The idea.** First translate every letter to its number. Then look at each number together with its **right neighbour**. If the neighbour is larger, subtract the number. Otherwise add it.

For `CXCIV`: 100 − 10 + 100 − 1 + 5 = 194.

`zip` walks through two lists side by side. The second list is `nums[1:] + [0]`: the same numbers shifted by one place, so each number is paired with the one after it. The last number has no neighbour, so it gets 0. Nothing is smaller than 0 here, which means the last number is always added.

**Trap: adding every letter.** `sum(VALUES[ch] for ch in "CXCIV")` gives 216, because it ignores the subtraction rule. It works on numerals such as `XVI`, so test your code with one that contains `IV` or `XC`.

**Alternative.** List the six pairs (`IV`, `IX`, `XL`, `XC`, `CD`, `CM`) in the dictionary too, and check two letters at a time. It works, but there are more cases to get wrong.

**Cost.** One pass over the letters: O(n) time.

> "I map each letter to its value and compare it with the next one. If the next value is larger I subtract, otherwise I add. That single comparison covers IV, IX, XL and the rest, in O(n)."
