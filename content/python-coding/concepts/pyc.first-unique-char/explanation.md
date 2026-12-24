**Problem.** Return the index of the first character that appears exactly once in a string, or -1 if every character repeats.

| input | expected output |
|---|---|
| `"coconut"` | `4` (the letter n) |
| `"noon"` | `-1` |

```python
from collections import Counter

def first_unique(s):
    counts = Counter(s)
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1

print(first_unique("coconut"), first_unique("noon"))   # 4 -1
```

**The idea.** Go through the string twice.

1. **Count.** `Counter` is a dictionary that maps each character to how many times it appears: c 2, o 2, n 1, u 1, t 1.
2. **Scan again from the left.** `enumerate` gives each position with its character. The first character whose count is 1 is the answer, so return its index at once.

n, u and t all appear once. Scanning the **string** from the left is what makes n the first.

Two passes over n characters is still O(n) time. The extra memory is one counter per different character.

**Trap: deciding during the first pass.** At index 0, c has been seen once and looks unique. It is only at index 2 that a second c turns up. You cannot know that a character is unique until you have read the whole string, so finish counting first.

**Slower alternative.** Checking `s.count(ch) == 1` for each character needs no dictionary, but `count` rereads the whole string every time: O(n²).

**Ask first:** do capital letters count as different from small ones, and do spaces count?

**Listed in public interview-prep sources:** data engineer, data analyst roles. Sources: [internshala.com](https://internshala.com/blog/?p=25981), [internshala.com](https://internshala.com/blog/infosys-coding-interview-questions-and-answers/).

> "I count every character in one pass, then walk the string again and return the first index whose count is one. Two passes, so O(n) time."
