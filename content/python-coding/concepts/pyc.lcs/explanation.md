**Problem.** A **subsequence** keeps letters in their order but may skip some. Return the longest one that both strings contain.

| a | b | expected output |
|---|---|---|
| `"STONE"` | `"ONSET"` | `"ONE"` |

```python
def lcs(a, b):
    # 1. fill the table
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i-1] == b[j-1]:
                dp[i][j] = dp[i-1][j-1] + 1
            else:
                dp[i][j] = max(dp[i-1][j], dp[i][j-1])
    # 2. walk back
    i, j, out = len(a), len(b), ""
    while i and j:
        if a[i-1] == b[j-1]:
            out = a[i-1] + out
            i, j = i - 1, j - 1
        elif dp[i-1][j] >= dp[i][j-1]:
            i -= 1
        else:
            j -= 1
    return out

print(lcs("STONE", "ONSET"))   # ONE
```

**The idea.** This is **dynamic programming**: solve small versions first and reuse their answers. `dp[i][j]` is the best length for the first `i` letters of `a` and the first `j` letters of `b`. If the two last letters are equal, extend the diagonal cell by 1. If not, take the larger of the cell above and the cell to the left.

The corner cell is only the length. To get the **letters**, walk back from the bottom-right corner. Equal letters belong to the answer: collect the letter and step diagonally. Otherwise step to the larger neighbour.

**Trap: subsequence is not substring.** A **substring** has no gaps. The longest shared substring here is `"ON"`, length 2. The subsequence `"ONE"` may skip letters.

For strings of length m and n, the table costs **O(m × n)** time and memory. The walk adds at most m + n steps.

**Listed in public interview-prep sources:** Infosys; data scientist roles. Sources: [educative.io](https://www.educative.io/blog/infosys-coding-interview-questions).

> "I fill a table where each cell is the best length for two prefixes: a match extends the diagonal, otherwise I take the larger of above and left. Then I walk back from the corner to collect the letters. O(m × n)."
