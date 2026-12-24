**Problem.** Replace every run of equal letters with the letter and the length of the run. A **run** is a stretch of the same letter with nothing in between.

| input | expected output |
|---|---|
| `"aaabbaa"` | `"a3b2a2"` |
| `"aaabbc"` | `"a3b2c1"` |

```python
def compress(s):
    out, count = [], 1
    for i in range(1, len(s) + 1):
        if i < len(s) and s[i] == s[i-1]:
            count += 1
        else:
            out.append(s[i-1] + str(count))
            count = 1
    return "".join(out)

print(compress("aaabbaa"))   # a3b2a2
```

**The idea.** Compare each letter with the one before it. If they are equal, the run goes on, so `count` grows. If they differ, the run has just ended: write down the previous letter with its count and start again at 1.

The pieces go into a list, and `"".join(out)` glues them together at the end. That is cheaper than adding to a string again and again, because a string can't be changed and each `+` may copy it.

**The last run.** A run is written when a *different* letter follows, but nothing follows the last one. So the loop goes one step past the end (`len(s) + 1`). There `i < len(s)` is false, and the `else` part writes the final run. Because `and` stops at the first false part, `s[i]` is never read out of range. Forgetting this step is the most common bug.

**Trap: `Counter`.** It counts letters in the whole string, so `"aaabbaa"` would give a5 and b2. The order and the second group of a's are lost.

**Cost.** One pass, O(n) time for n letters.

> "I walk through the string once, compare each letter with the previous one, and write the letter and count when the run ends. I go one step past the end so the last run is written too."
