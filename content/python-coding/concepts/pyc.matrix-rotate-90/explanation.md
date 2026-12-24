**Problem.** Turn a square grid a quarter turn clockwise. Change the grid itself instead of building a second one (this is called working **in place**).

| input | expected output |
|---|---|
| `[1, 2, 3]` | `[7, 4, 1]` |
| `[4, 5, 6]` | `[8, 5, 2]` |
| `[7, 8, 9]` | `[9, 6, 3]` |

```python
def rotate(m):
    n = len(m)
    for r in range(n):
        for c in range(r + 1, n):
            m[r][c], m[c][r] = m[c][r], m[r][c]
    for row in m:
        row.reverse()
    return m

print(rotate([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))
# [[7, 4, 1], [8, 5, 2], [9, 6, 3]]
```

**The idea.** After a clockwise turn, the top row becomes the right-hand column. Two easy moves do that:

1. **Transpose**: swap each cell with its mirror image across the diagonal that runs from top-left to bottom-right. Row 0 becomes column 0.
2. **Reverse each row**, so column 0 becomes the last column.

`m[r][c]` means row `r`, column `c`, both counted from 0. For n rows and n columns there are n × n cells and each is moved a fixed number of times, so the time is O(n²). The extra memory is O(1): it does not grow with the grid.

**Trap: starting the inner loop at 0.** With `range(n)` instead of `range(r + 1, n)`, every pair is swapped twice, and the second swap undoes the first. Visit only the cells to the right of the diagonal.

**Alternative.** `[list(row) for row in zip(*m[::-1])]` gives the same answer in one line. It builds a new grid, so it is not in place.

**Listed in public interview-prep sources:** Infosys; data scientist roles. Sources: [internshala.com](https://internshala.com/blog/infosys-coding-interview-questions-and-answers/), [educative.io](https://www.educative.io/blog/infosys-coding-interview-questions).

> "I transpose the matrix by swapping across the main diagonal, then reverse every row. That is a clockwise quarter turn, in O(n²) time with no second matrix."
