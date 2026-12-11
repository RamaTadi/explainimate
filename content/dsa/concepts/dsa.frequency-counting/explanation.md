**Frequency counting** means scanning the input once and keeping a running count for each item in a hash map. After that one pass, "how many times does x appear?" costs O(1).

Why care: it turns many "find the duplicate / unique / most common" questions from nested loops into a single pass. "First non-repeating character" and "are two strings anagrams?" are fresher staples built on it.

**The example: the first character that appears once.**

```python
def first_unique(s):
    counts = {}
    for ch in s:                              # pass 1: count
        counts[ch] = counts.get(ch, 0) + 1
    for i, ch in enumerate(s):                # pass 2: ask
        if counts[ch] == 1:
            return i
    return -1

print(first_unique("swiss"))   # 1  ('w')
```

**How it works.**
- **Pass 1** walks the string. `counts.get(ch, 0)` returns the count so far, or 0 the first time a character is seen, and adds 1. For "swiss" the map ends as `{'s': 3, 'w': 1, 'i': 1}`.
- **Pass 2** walks the *string* again from the left, not the map, because the question is about the first position. 's' has count 3, so skip it. 'w' has count 1, so return index 1.

**Why it is faster.** The obvious approach counts each character by scanning the whole string again: n characters × n steps = O(n²). Counting once and then looking up is two passes of O(1) steps: **O(n) time**. The map holds one entry per distinct character.

**The 26-slot count array.** If the input is only lowercase letters, you do not need a hash map. Use a list of 26 zeros, one slot per letter. Python's `ord(ch)` gives a character's number code, and the letters a to z have consecutive codes, so `ord(ch) - ord('a')` is 0 for 'a', 1 for 'b', up to 25 for 'z':

```python
counts = [0] * 26
for ch in "swiss":
    counts[ord(ch) - ord('a')] += 1   # s -> slot 18, w -> 22, i -> 8
```

It is the same pattern with a fixed size and no hashing. For two anagrams, the two strings produce identical count arrays.

In Python, `collections.Counter(s)` builds the frequency map in one call.

> "I count once with a hash map, `counts[x] = counts.get(x, 0) + 1`, then make a second pass that reads the counts in O(1) each. That turns an O(n²) nested loop into O(n). For lowercase letters, a 26-slot array indexed by `ord(ch) - ord('a')` works the same way."
