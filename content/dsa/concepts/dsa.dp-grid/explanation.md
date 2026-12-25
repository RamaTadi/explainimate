In **grid DP** you walk through a grid moving only **right or down**. That rule means the last move into any cell came from exactly two places: the cell **above** it or the cell to its **left**. So each cell's answer is built from those two neighbours.

Why care: "unique paths" and "minimum path sum" are the classic first 2D DP questions, and the same top-or-left shape returns in string problems later.

**Minimum path sum.** Each cell has a cost; find the cheapest route from the top-left to the bottom-right.

1. **State.** `dp[r][c]` = the cheapest cost to reach cell `(r, c)`.
2. **Transition.** Come from the cheaper neighbour, then pay this cell: `dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1])`.
3. **Base cases.** The first row can only be reached from the left, the first column only from above, so both are running totals.
4. **Order.** Row by row, left to right: the cell above and the cell to the left are always done already.

```python
grid = [[1, 3, 1],
        [1, 5, 1],
        [4, 2, 1]]
R, C = len(grid), len(grid[0])
dp = [[0] * C for _ in range(R)]
for r in range(R):
    for c in range(C):
        if r == 0 and c == 0:
            dp[r][c] = grid[0][0]
        elif r == 0:
            dp[r][c] = dp[r][c-1] + grid[r][c]
        elif c == 0:
            dp[r][c] = dp[r-1][c] + grid[r][c]
        else:
            dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1])
print(dp[R-1][C-1])   # 7   (path 1 → 3 → 1 → 1 → 1)
```

**Getting the path back.** Start at the bottom-right and keep stepping to whichever neighbour, above or left, has the smaller `dp` value. That retraces the cheapest route.

**Unique paths: same shape, different rule.** To count routes instead, add rather than take the minimum: `paths[r][c] = paths[r-1][c] + paths[r][c-1]`, with 1 along the first row and column. A 3 × 3 grid has 6 routes.

**Cost.** Every cell is computed once from two lookups: O(rows × cols) time. Because each row reads only the row above, one row of memory is enough.

> "Moves are only right or down, so a cell's last step came from above or the left. dp[r][c] = cost + min(top, left), filled row by row: O(rows × cols)."
