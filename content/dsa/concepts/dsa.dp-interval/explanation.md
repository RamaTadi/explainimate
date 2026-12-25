In **interval DP** the state is a **range** of items: `dp[i][j]` is the best answer for the piece from item `i` to item `j`. To solve a range, you try every **split point**, the place where its last step joins a left part and a right part.

Why care: classic hard-round questions, such as matrix-chain multiplication and "burst balloons", are interval DP. Recognising the shape is most of the work.

**Example: merging piles.** A row of piles of stones, sizes `[3, 1, 4, 2]`. You may merge two **neighbouring** piles; it costs the size of the new pile. Keep merging until one pile is left. The order matters: (3+1), (4+2), then the rest costs 4 + 6 + 10 = 20, but starting with 1+4 costs 5 + 8 + 10 = 23.

**State.** `dp[i][j]` = the cheapest cost to merge piles `i..j` into one. One pile needs nothing: `dp[i][i] = 0`.

**Transition.** Look at the **last** merge of the range. It joins a pile made from `i..k` with a pile made from `k+1..j`, for some split `k`. Both halves are smaller ranges. The last merge always costs the total of `i..j`, whatever the split. So:

`dp[i][j] = min(dp[i][k] + dp[k+1][j] for k in i..j-1) + total(i..j)`

```python
def merge_cost(piles):
    n = len(piles)
    pre = [0]
    for x in piles:
        pre.append(pre[-1] + x)            # prefix sums: total(i..j) in O(1)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n + 1):         # short ranges first
        for i in range(n - length + 1):
            j = i + length - 1
            dp[i][j] = min(dp[i][k] + dp[k+1][j] for k in range(i, j)) + pre[j+1] - pre[i]
    return dp[0][n-1]

print(merge_cost([3, 1, 4, 2]))   # 20
```

**The fill order is by length.** Every split creates two shorter ranges, so fill all length-2 ranges, then length 3, and so on. In the table this fills diagonal by diagonal toward the top-right corner, which holds the answer. For the whole row: splits give 0 + 12, 4 + 6 and 12 + 0; the best is 10, plus the total 10, so **20**.

**Cost.** About n²/2 ranges, each trying up to n splits: **O(n³)** time, O(n²) space.

> "Interval DP: dp[i][j] is the best answer for range i..j. Try every split k for the last step, combine dp[i][k] and dp[k+1][j], and fill ranges by increasing length. O(n³)."
