A **2D prefix sum** is the grid version of a prefix sum. Entry `P[r][c]` holds the sum of every cell **above and to the left** of row `r`, column `c`. With it, the sum of any sub-rectangle takes four lookups.

Why care: "sum of a sub-rectangle in O(1)" is a common follow-up to the 1D range-sum question. Without preprocessing, each query loops over every cell of the rectangle.

**The grid of totals.** Give `P` one extra row and column of zeros, so `P[0][…]` and `P[…][0]` mean "nothing". Then `P[r][c]` covers rows `0..r-1` and columns `0..c-1`.

**Building it.** Each entry is its cell, plus the block above, plus the block to the left. Those two blocks overlap in a corner, which got counted twice, so subtract it once:

```python
grid = [[3, 0, 1, 4],
        [5, 6, 3, 2],
        [1, 2, 0, 1],
        [4, 1, 0, 1]]
R, C = len(grid), len(grid[0])
P = [[0] * (C + 1) for _ in range(R + 1)]
for r in range(R):
    for c in range(C):
        P[r+1][c+1] = grid[r][c] + P[r][c+1] + P[r+1][c] - P[r][c]

def rect_sum(r1, c1, r2, c2):
    return P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]

print(rect_sum(1, 1, 2, 2))   # 11  (6 + 3 + 2 + 0)
```

**The query, as overlapping rectangles.** Start with the big rectangle from the top-left corner down to the query's bottom-right: `P[3][3] = 21`. Take away the strip above the query (`P[1][3] = 4`) and the strip to its left (`P[3][1] = 9`). Those strips overlap in the top-left corner block, which has now been subtracted **twice**, so add it back once (`P[1][1] = 3`): `21 - 4 - 9 + 3 = 11`. This "add, subtract, add back the overlap" idea is called **inclusion-exclusion**.

**The cost.** Building is O(rows × cols) once. Every rectangle query after that is four lookups: O(1). As with 1D prefix sums, it only works while the grid does not change.

> "P[r][c] holds the sum above and left of each cell. A rectangle sum is the big corner block minus the strip above, minus the strip to the left, plus the doubly removed corner: four lookups, O(1)."
