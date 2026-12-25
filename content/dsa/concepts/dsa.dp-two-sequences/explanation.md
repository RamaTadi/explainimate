Many string questions compare **two sequences**: the longest common subsequence, edit distance, matching. They all use one grid, where `dp[i][j]` answers the question for the **first `i` letters** of one string and the **first `j` letters** of the other. Each cell looks only at the last letter of each prefix.

Why care: "longest common subsequence" and "edit distance" are classic interview DP, and once you see the grid, both are a few lines.

**Longest common subsequence (LCS).** A common subsequence is a set of letters appearing **in the same order** in both strings, gaps allowed. For `"ACE"` and `"ABCDE"` it is `ACE`, length 3.

**State.** `dp[i][j]` = LCS length of `a[:i]` and `b[:j]`. Row 0 and column 0 are 0: an empty prefix shares nothing.

**Transition.** Compare the last letters, `a[i-1]` and `b[j-1]`.
- **Equal**: that letter can end the common subsequence. Take the **diagonal** and add 1: `dp[i-1][j-1] + 1`.
- **Different**: one of them is not used. Drop either one and keep the better: `max(dp[i-1][j], dp[i][j-1])`, the cell **above** or the cell to the **left**.

```python
def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i-1] == b[j-1]:
                dp[i][j] = dp[i-1][j-1] + 1
            else:
                dp[i][j] = max(dp[i-1][j], dp[i][j-1])
    return dp[m][n]

print(lcs("ACE", "ABCDE"))   # 3
```

The `i-1` is not a typo: the table has one extra row and column for the empty prefix, so cell `i` talks about letter `i-1`.

**Getting the letters.** Walk back from the bottom-right corner. On a match, step diagonally and collect the letter; otherwise step toward the larger neighbour. You collect E, C, A, which reversed is `ACE`.

**Edit distance, same grid.** `dp[i][j]` = fewest single-letter inserts, deletes or replacements that turn `a[:i]` into `b[:j]`. Row 0 is `j` and column 0 is `i`. On a match take the diagonal unchanged; otherwise `1 + min(above, left, diagonal)`, which mean delete, insert and replace. `"horse"` to `"ros"` takes 3.

**Cost.** One O(1) step per cell: **O(m × n)** time.

> "dp[i][j] is the answer for the first i letters of one string and the first j of the other. Match: diagonal + 1. Mismatch: max of above and left. O(m × n)."
