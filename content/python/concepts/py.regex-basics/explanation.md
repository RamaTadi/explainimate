A **regular expression** (regex) is a small pattern that describes text you want to find, such as "one or more digits". Python's `re` module searches text with these patterns. It is the tool for jobs that plain string methods like `split` or `find` cannot express, such as pulling every number out of a sentence.

```python
import re
text = "order 66 shipped to 221B"

print(re.match(r"\d+", text))     # None
print(re.search(r"\d+", text))    # <re.Match ... match='66'>
print(re.findall(r"\d+", text))   # ['66', '221']
```

**Reading the pattern.** `\d` means "any digit". `+` means "one or more of the thing before me". So `\d+` means "one or more digits in a row". A few other building blocks: `\w` is a letter, digit or underscore, `.` is any single character, and `*` means "zero or more".

The `r` in front of the string makes it a **raw string**: backslashes are kept exactly as typed, so `\d` reaches the `re` module unchanged. Always write patterns as raw strings.

**match vs search vs findall.** This is the classic interview question, and the difference is *where* each one looks.

- `re.match` checks **only at the start** of the text. The text starts with `o`, not a digit, so it returns `None`.
- `re.search` tries position 0, then 1, then 2, and so on, and returns the **first** place the pattern fits: `66`.
- `re.findall` keeps going to the end and returns a **list of every** match: `['66', '221']`. In `221B` the match stops at `B`, because `B` is not a digit.

`match` and `search` return a **match object** when they succeed. Call `.group()` on it to get the matched text: `re.search(r"\d+", text).group()` is `"66"`. Because they return `None` on failure, check the result before calling `.group()`.

**Rule of thumb.** Use string methods for simple, fixed text. Reach for a regex when the shape of the text matters, and keep patterns short enough that a reader can check them.

> "A regex is a pattern for text. `re.match` only tries the start of the string, `re.search` returns the first match anywhere, and `re.findall` returns a list of all matches. Write patterns as raw strings."
