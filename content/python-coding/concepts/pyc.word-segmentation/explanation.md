**Problem.** Can the whole string be cut into words from the list? Words may be reused, and no letter may be left over.

| s | words | expected output |
|---|---|---|
| `"nowhereto"` | now, no, here, where | `False` |
| `"nowhereto"` | now, no, here, where, to | `True` |

```python
from functools import cache

def word_break(s, words):
    @cache
    def can_split(i):
        if i == len(s):
            return True
        for w in words:
            if s.startswith(w, i) and can_split(i+len(w)):
                return True
        return False
    return can_split(0)

print(word_break("nowhereto", ["now", "no", "here", "where"]))
# False
```

**The idea.** `can_split(i)` answers one smaller question: can the letters **from position i to the end** be split? Try every word that fits at `i`, then ask the same question for what is left. A function that calls itself like this is **recursive**. If we reach the end of the string, everything was used, so the answer is `True`.

Here `now` + `here` and `no` + `where` both arrive at position 7, with `to` left. No word fits, so position 7 is a **dead end**.

**Trap: solving the same rest again.** Different cuts often arrive at the same position. Without memory the function repeats all the work below it, and the time can grow exponentially with the length. `@cache` stores the answer for each `i`, so every position is solved **once**. The words before `i` don't matter, only the position does. This is **memoization**: remember a result instead of computing it again.

**Cost.** For n positions and m words there are at most n × m checks, each comparing a few letters.

The same solution can be written as a loop that fills a table from left to right. That avoids Python's limit on nested calls for very long strings.

> "can_split(i) says whether the rest from position i can be split. I try each word that fits there and recurse on what remains. Caching by position means each rest is solved once."
