**Problem.** A **palindrome** reads the same forwards and backwards. Check whether a string is one, ignoring upper/lower case and every character that isn't a letter or a digit.

| input | expected output |
|---|---|
| `"Race car!"` | `True` |
| `"Data!"` | `False` |

```python
def is_palindrome(s):
    clean = [c.lower() for c in s
             if c.isalnum()]
    l, r = 0, len(clean) - 1
    while l < r:
        if clean[l] != clean[r]:
            return False
        l += 1
        r -= 1
    return True

print(is_palindrome("Race car!"))   # True
print(is_palindrome("Data!"))       # False
```

**The idea.** First clean the text: `isalnum()` is true for letters and digits, so spaces and punctuation are dropped, and `lower()` makes `R` and `r` equal. Then put one index, `l`, at the left end and one, `r`, at the right end. This is called **two pointers**. If the two characters differ, stop: it's not a palindrome. If they match, move both one step inwards. When the pointers meet, every pair has matched.

**Shorter alternative.** `return clean == clean[::-1]` compares the cleaned list with its reverse. It is fine to say first; the interviewer often then asks for two pointers, which can stop at the first mismatch.

**Trap.** Comparing the raw string: `"Race car!"` starts with `R` and ends with `!`, so a check without cleaning says `False`.

**Cost.** O(n) time for n characters, and O(n) extra space for the cleaned list.

**Listed in public interview-prep sources:** LatentView; data engineer, data scientist, data analyst roles. Sources: [DataCamp](https://datacamp.com/blog/top-python-interview-questions-and-answers), [Board Infinity](https://discuss.boardinfinity.com/t/latentview-assistant-manager-data-analytics-interview-questions-experience-guide/23384), [Internshala](https://internshala.com/blog/?p=25981), [Internshala (TCS)](https://internshala.com/blog/tcs-python-interview-questions/).

> "I keep only letters and digits in lower case, then walk two pointers in from both ends. Any mismatch means False; if they meet, it is True. O(n) time."
