**Multi-source BFS** starts breadth-first search from many places at once: put **every** starting point in the queue at distance 0, then run the usual BFS loop.

Why care: "rotting oranges" and "distance to the nearest 0" are both this one trick.

**The problem.** In a grid, 2 is a rotten orange, 1 is fresh and 0 is empty. Each minute, every rotten orange rots its fresh neighbours up, down, left and right. How many minutes until no fresh orange is left? Return -1 if some can never rot.

One BFS per rotten orange would repeat the work for every source. Instead, **queue all rotten oranges first**, at minute 0: their waves grow together, one ring per minute.

```python
from collections import deque

def oranges_rotting(grid):
    rows, cols = len(grid), len(grid[0])
    q, fresh = deque(), 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 2:
                q.append((r, c, 0))      # all sources at minute 0
            elif grid[r][c] == 1:
                fresh += 1
    minutes = 0
    while q:
        r, c, t = q.popleft()
        minutes = t                      # queue is in time order
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 1:
                grid[nr][nc] = 2         # rot it now = mark visited
                fresh -= 1
                q.append((nr, nc, t + 1))
    return minutes if fresh == 0 else -1

print(oranges_rotting([[2, 1, 1, 1, 1],
                       [1, 1, 0, 1, 1],
                       [0, 1, 1, 1, 2]]))   # 3
```

**Why it is correct.** It is ordinary BFS from an imaginary extra vertex joined to every source by one edge. The queue still holds cells in order of distance, so the first wave to reach a cell comes from its **nearest** source. Here the left and right waves meet at (0, 3), which rots at minute 3.

The answer is when the last orange rots. If `fresh` stays above 0, an orange is walled off: return -1.

**Cost.** Each cell enters the queue at most once: **O(rows x cols)** time and space, however many sources there are.

> "Multi-source BFS seeds the queue with every source at distance 0, so one wave spreads from all of them together. Each cell is reached first by its nearest source, in O(rows x cols), instead of one BFS per source."
