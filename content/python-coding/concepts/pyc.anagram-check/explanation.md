**Problem.** Two words are **anagrams** if one uses exactly the letters of the other, in any order. Return `True` or `False`.

| a | b | expected |
|---|---|---|
| `"state"` | `"taste"` | `True` |
| `"state"` | `"asset"` | `False` |

```python
from collections import Counter

def is_anagram(a, b):
    if len(a) != len(b):
        return False
    counts = Counter(a)
    for ch in b:
        if counts[ch] == 0:
            return False
        counts[ch] -= 1
    return True

print(is_anagram("state", "taste"))   # True
print(is_anagram("state", "asset"))   # False
```

**The idea.** A **Counter** is a dictionary that counts items. `Counter("state")` holds two t and one each of s, a and e. Treat these as letters you may spend. Each letter of `b` uses one up. If a letter is needed but none is left, the words are not anagrams. A letter that was never there counts as 0.

The length check matters. Without it, `"stat"` would pass against `"state"`, because it never runs out of letters.

**Trap: comparing sets.** `set("state") == set("asset")` is `True`, because a set keeps only one copy of each letter. It forgets **how many** there are, and `"asset"` needs two s.

**Shorter alternatives.** `Counter(a) == Counter(b)` is also O(n) for words of n letters. `sorted(a) == sorted(b)` puts both words in letter order and compares them. It is correct and easy to read, but sorting takes O(n log n) time.

**Listed in public interview-prep sources:** Infosys; data engineer, data analyst roles. Sources: [internshala.com](https://internshala.com/blog/?p=25981), [ambitionbox.com](https://www.ambitionbox.com/interviews/cognizant-interview-questions/python-software-developer).

> "If the lengths differ it is not an anagram. Otherwise I count the letters of the first word and spend them with the second. If a letter runs out, the answer is False. That is O(n) time."
