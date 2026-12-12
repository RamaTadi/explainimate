**KMP** (Knuth-Morris-Pratt, after its three inventors) finds a pattern inside a text in **O(n + m)** time, for text length n and pattern length m. The simple method can take O(n·m).

Why care: "what is the KMP failure table?" is a classic senior string question.

**The slow way.** Try every start position and compare character by character; on a mismatch, move one place right and start over. Text `ABABABC`, pattern `ABABC`: at start 0, `ABAB` matches, then `A` meets `C`. The naive method moves to start 1 and **re-reads** text it has already seen.

**The insight.** We just matched `ABAB`. Its last two characters, `AB`, are also its first two. So the pattern can slide forward until its own `AB` sits over the text's `AB`, and comparison continues at the **same** text position.

**The failure table** (also called the LPS array, "longest proper prefix that is also a suffix") stores that overlap for every prefix of the pattern. A **proper prefix** is a start of the string that is shorter than the whole string. For `ABABC`:

```
prefix:  A   AB   ABA   ABAB   ABABC
table:   0   0    1     2      0
```

`ABA` scores 1 (`A` starts and ends it); `ABAB` scores 2 (`AB`).

**The search.** Pointer `i` walks the text and `j` counts how many pattern characters match.

```python
def kmp_search(text, p, lps):     # lps = failure table of p
    j = 0
    for i, ch in enumerate(text):
        while j and ch != p[j]:
            j = lps[j - 1]        # slide the pattern; i stays
        if ch == p[j]:
            j += 1
        if j == len(p):
            return i - len(p) + 1  # start of the match
    return -1

print(kmp_search("ABABABC", "ABABC", [0, 0, 1, 2, 0]))  # 2
```

At the mismatch, `j` is 4, so `j` becomes `lps[3]`, which is 2. Pattern position 2 is compared with the same text character, and the match is found at index 2.

**Why O(n + m).** `i` only moves forward. Each fallback shrinks `j`, which can only shrink as much as it grew: O(n) in total. The table is built the same way, matching the pattern against itself, in O(m).

> "KMP precomputes, for each prefix of the pattern, the longest proper prefix that is also a suffix. On a mismatch it slides the pattern to that length instead of restarting, so the text pointer never goes back: O(n + m)."
