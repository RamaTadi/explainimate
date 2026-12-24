**Problem.** A string mixes letters and digits. Digits side by side form one number. How many **different** numbers does it contain? A leading zero does not matter: `08` is 8.

| text | numbers in it | expected output |
|---|---|---|
| `"b8x24k08z5y24"` | 8, 24, 8, 5, 24 | `3` |

```python
import re

def count_unique_numbers(text):
    parts = re.findall(r"\d+", text)
    numbers = {int(p) for p in parts}
    return len(numbers)

print(count_unique_numbers("b8x24k08z5y24"))   # 3
```

**The idea.** There are three small steps.

1. **Find the runs of digits.** A regular expression is a pattern for text. `\d` means one digit and `+` means one or more, so `\d+` catches a whole run such as `24`, not just `2`. `re.findall` returns every match: `['8', '24', '08', '5', '24']`.
2. **Turn them into numbers.** The matches are still text. `int("08")` gives the number 8.
3. **Drop the repeats.** The curly brackets build a **set**, a collection that keeps each value once. `len` counts what is left.

**Trap: comparing text instead of numbers.** Without `int`, the set would hold `"8"` and `"08"`. As text they are different, so the count would be 4. Converting first is what makes them equal.

**Questions to ask first.** Can the string contain minus signs or decimal points? `\d+` ignores both: `-3` is read as 3, and `2.5` as the two numbers 2 and 5. Should `08` and `8` really count as one? If the digits are codes, such as postcodes, the answer may be no, and then you leave out `int`.

**Cost.** One pass over the text's n characters: O(n) time.

> "I use findall with \d+ to get every run of digits, convert each to int so that leading zeros don't matter, put them in a set, and return its length."
