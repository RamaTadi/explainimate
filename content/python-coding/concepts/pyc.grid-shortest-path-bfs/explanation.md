**Problem.** `0` is an open cell and `1` is a wall. Move up, down, left or right, one cell per step. Return the fewest steps from start to goal, or -1 if there is no way.

```
S 0 0 0 0
0 1 1 1 0
0 0 0 1 G      expected output: 6
1 1 0 1 0
1 1 0 0 0
```

```python
from collections import deque

def neighbours(grid, cell):
    r, c = cell
    for nr, nc in [(r+1, c), (r-1, c), (r, c+1), (r, c-1)]:
        if (0 <= nr < len(grid) and 0 <= nc < len(grid[0])
                and grid[nr][nc] == 0):
            yield nr, nc

def shortest_path(grid, start, goal):
    dist = {start: 0}
    queue = deque([start])
    while queue:
        cell = queue.popleft()
        for nxt in neighbours(grid, cell):
            if nxt not in dist:
                dist[nxt] = dist[cell] + 1
                queue.append(nxt)
    return dist.get(goal, -1)

grid = [[0, 0, 0, 0, 0],
        [0, 1, 1, 1, 0],
        [0, 0, 0, 1, 0],
        [1, 1, 0, 1, 0],
        [1, 1, 0, 0, 0]]
print(shortest_path(grid, (0, 0), (2, 4)))   # 6
```

**The idea.** This is **breadth-first search** (BFS): visit all cells 1 step away, then all cells 2 steps away, and so on, like water spreading. A **queue** (first in, first out) keeps that order. `dist` stores the steps to each cell and also tells us which cells were already reached. The first time a cell is reached is by the fewest steps.

`dist.get(goal, -1)` gives -1 when the water never arrived. You can also stop early, as soon as the goal is reached.

**Trap: depth-first search.** It follows one route to its end before trying another, so the first route it finds may be the long one. Here the way down and around takes **10** steps.

Each open cell enters the queue once, so the cost is **O(rows × columns)**.

**Listed in public interview-prep sources:** Walmart; data engineer roles. Sources: [dev.to](https://dev.to/gowthampotureddi/walmart-data-engineering-interview-questions-mem).

> "I run a breadth-first search from the start with a queue and a dictionary of distances. The first time I reach a cell is by the fewest steps, so the goal's distance is the answer, or -1 if it was never reached."
