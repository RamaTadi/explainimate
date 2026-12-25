**Problem.** A **prefix** is the beginning of a word. Return the longest prefix that **all** words share.

| words | expected |
|---|---|
| `["stream", "street", "strap"]` | `"str"` |
| `["stream", "street", "st"]` | `"st"` |
| `["cat", "dog"]` | `""` |

```python
def common_prefix(words):
    first = words[0]
    for i, ch in enumerate(first):
        for word in words[1:]:
            if i == len(word) or word[i] != ch:
                return first[:i]
    return first

print(common_prefix(["stream", "street", "strap"]))   # str
print(common_prefix(["stream", "street", "st"]))      # st
print(repr(common_prefix(["cat", "dog"])))            # ''
```

**The idea.** Write the words under each other and read **column by column**. The first word is the guide: `enumerate` gives each of its letters `ch` with its position `i`. Every other word must have the same letter at that position. At the first word that does not, stop. The columns before `i` all matched, so the answer is `first[:i]`, the first `i` letters.

If the loop never stops, the whole first word is a prefix of all the others, so return it.

**Trap: a shorter word.** `word[i]` on a word with no letter at position `i` raises an `IndexError`. The check `i == len(word)` comes first. Python evaluates `or` from left to right and skips the second part when the first is true.

**Ask about an empty list.** `words[0]` fails on `[]`. If that can happen, start with `if not words: return ""`.

**Short alternative.** Compare only `min(words)` and `max(words)`, the first and the last word in alphabetical order. A beginning that those two share is shared by every word between them.

**Cost.** In the worst case every letter is read once: O(total number of letters). Often it stops much earlier.

> "I compare the words column by column, using the first word as the guide. At the first difference, or when a word ends, I return the part before it. That is at most one look at every letter."
