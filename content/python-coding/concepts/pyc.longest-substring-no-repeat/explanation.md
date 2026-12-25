**Problem.** A **substring** is a run of neighbouring characters. Return the length of the longest one in which no character appears twice.

| text | longest run | expected output |
|---|---|---|
| `"noonday"` | `"onday"` | `5` |

```python
def longest_unique(s):
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best

print(longest_unique("noonday"))   # 5
```

**The idea.** Keep a **window**: the stretch of text from index `left` to index `right` that has no repeats. `right` moves one character at a time and the window grows.

The dictionary `last` stores the index where each character was last seen. When a character comes back and its earlier copy is inside the window, move `left` to the place **just after that copy**. The window is free of repeats again. After every character, compare the window's length, `right - left + 1`, with the best so far.

The version with a set, taught in the sliding window lesson, moves `left` one place at a time. Remembering positions lets it **jump** there in one move.

**Trap: forgetting `last[ch] >= left`.** In `"noonday"`, the second `n` was seen before at index 0. But the window already starts at index 2, so that old `n` is outside and does not matter. Without the check, `left` would move **back** to 1, the window would hold two `o`s, and the answer would be 6. `left` must never move backwards.

**Cost.** Each of the n characters is read once: O(n) time. `last` holds one entry per different character.

> "I slide a window and remember where each character was last seen. When a repeat falls inside the window, I jump left to just past it. Every character is read once, so it is O(n)."
