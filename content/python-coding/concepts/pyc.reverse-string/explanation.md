**Problem.** Return a string in reverse order. Do it once with slicing, then once with neither slicing nor the built-in `reversed`.

| input | expected output |
|---|---|
| `"spark"` | `"kraps"` |

```python
def reverse_slice(s):
    return s[::-1]

def reverse_loop(s):
    result = ""
    for ch in s:
        result = ch + result
    return result

print(reverse_slice("spark"))   # kraps
print(reverse_loop("spark"))    # kraps
```

**The idea.** A slice is written `s[start:stop:step]`. In `s[::-1]`, start and stop are left out, so it covers the whole string, and the step `-1` walks from the last character to the first.

The loop reads the characters from left to right and puts each new one **in front of** the answer so far. The first character read keeps getting pushed right, so it ends up last.

**Trap: the order of the `+`.** `result = result + ch` adds at the back and rebuilds the original string. It must be `ch + result`.

**Cost.** A string can't be changed in place, so every `+` builds a new string and copies the old characters. For a long string that copying adds up to O(n²) work, where n is the number of characters. Slicing copies each character once: O(n). If the interviewer wants a fast loop, walk the indexes backwards, collect the characters in a list and join them once:

```python
def reverse_join(s):
    chars = []
    for i in range(len(s) - 1, -1, -1):
        chars.append(s[i])
    return "".join(chars)
```

**Listed in public interview-prep sources:** TCS, Accenture; data engineer, data scientist, data analyst roles. Sources: [Internshala](https://internshala.com/blog/?p=25981), [AmbitionBox](https://www.ambitionbox.com/interviews/tcs-interview-questions/python-developer), [Internshala (TCS)](https://internshala.com/blog/tcs-python-interview-questions/), [Medium (Day 92 series)](https://medium.com/@krthiak/pyspark-sql-and-python-hands-on-interview-questions-day-92-of-100-days-of-data-engineering-ai-ef14419c98a6).

> "In real code I use s[::-1]. Without slicing, I loop over the characters and put each one in front of the result, or collect them backwards in a list and join once to stay O(n)."
