A 2D grid is a **graph in disguise**: each cell is a vertex, with edges to the cells directly up, down, left and right. No adjacency list is built; neighbours are computed when needed.

Why care: "number of islands" and "flood fill" (the paint-bucket tool) are among the most asked graph problems.

**The neighbours of cell (r, c)** are (r - 1, c), (r + 1, c), (r, c - 1) and (r, c + 1). Border cells have fewer, so every move needs a **bounds check**: `0 <= r < rows` and `0 <= c < cols`. Diagonal cells are not neighbours unless the problem says so.

**Flood fill** spreads from one cell to every connected cell of the same kind, by DFS or BFS.

**Number of islands.** 1 is land, 0 is water; an island is land joined up, down, left or right.

```python
def num_islands(grid):
    rows, cols = len(grid), len(grid[0])

    def sink(r, c):                      # flood fill by DFS
        if r < 0 or r >= rows or c < 0 or c >= cols:
            return                       # off the grid
        if grid[r][c] != 1:
            return                       # water, or already sunk
        grid[r][c] = 0                   # mark visited by sinking it
        sink(r + 1, c)
        sink(r - 1, c)
        sink(r, c + 1)
        sink(r, c - 1)

    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:          # land no earlier sink reached
                count += 1
                sink(r, c)
    return count

grid = [[1, 1, 0, 0, 0],
        [1, 0, 0, 1, 1],
        [1, 0, 1, 0, 0]]
print(num_islands(grid))   # 3
```

This is connected components on a grid: the scan counts island 1 at (0, 0) and sinks its four cells, then island 2 at (1, 3). Cell (2, 2) touches (1, 3) only at a corner, so it is island 3.

**Marking visited.** Sinking land to 0 is the cheapest mark; to keep the input intact, use a `seen` set of `(r, c)` pairs.

**Cost.** Each cell is marked once and looks at four neighbours: **O(rows x cols)** time. On a huge all-land grid, recursive DFS can exceed Python's recursion limit; BFS avoids that.

> "Treat each cell as a vertex with up to four neighbours, bounds-checked. Scan the grid; each unvisited land cell starts a new island, and a DFS or BFS flood fill marks the rest of it. O(rows x cols)."
