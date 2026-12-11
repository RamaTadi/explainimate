A **2D array**, or **matrix**, is a grid of values arranged in rows and columns, like a spreadsheet or a game board. Each cell has two indices: its **row** `r` (counted from 0, top to bottom) and its **column** `c` (counted from 0, left to right).

Grids show up in interviews as images, game boards, maps and tables. Almost every grid problem starts with walking the cells in the right order.

```python
grid = [[1, 2, 3],
        [4, 5, 6]]          # 2 rows, 3 columns
print(grid[1][2])           # 6: row 1, column 2
rows, cols = len(grid), len(grid[0])

for r in range(rows):       # row by row: 1 2 3 4 5 6
    for c in range(cols):
        print(grid[r][c], end=" ")

for c in range(cols):       # column by column: 1 4 2 5 3 6
    for r in range(rows):
        print(grid[r][c], end=" ")
```

**How the indexing works.** In Python a 2D array is a list of rows. `grid[1]` is the whole row `[4, 5, 6]`, and `grid[1][2]` then picks item 2 of that row. So the row index always comes first. `len(grid)` counts rows; `len(grid[0])` counts columns.

**The loop order decides the walk.** Two nested loops visit every cell. Whichever index is in the **outer** loop changes slowly; the inner one changes fast. Rows outside gives **row by row**. Columns outside gives **column by column**. You still write `grid[r][c]` in both: only the order of visits changes.

**Diagonals need one loop.** In a square grid of size n, the **main diagonal** (top-left to bottom-right) is every cell where `r == c`: `grid[i][i]`. The **other diagonal** (top-right to bottom-left) is where `r + c == n - 1`: `grid[i][n - 1 - i]`. Each has only n cells.

**Cost.** A full traversal touches every cell once: O(rows × columns). A diagonal touches n cells: O(n). Harder walks, such as printing a grid in spiral order, are built from the same moves: a loop along one row or column at a time.

A frequent bug is swapping the indices, `grid[c][r]`. It seems to work on square grids and crashes on others.

> "A 2D array is a list of rows, so grid[r][c] picks the row first, then the column. The outer loop sets the order: rows outside walks row by row, columns outside walks column by column. Diagonals are r == c and r + c == n − 1. A full walk is O(rows × columns)."
