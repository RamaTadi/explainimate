**Word search** asks: can you spell a word by walking through a grid of letters, one step at a time up, down, left or right, using each cell at most once in the word?

Why care: it is a classic interview problem, and "why unmark the cell on the way back?" separates a correct answer from a buggy one.

**Example.** Find `BOOK` in this grid.

```python
board = [list("KOB"),
         list("COB")]
word = "BOOK"
R, C = len(board), len(board[0])
STEPS = [(0, 1), (1, 0), (0, -1), (-1, 0)]   # right, down, left, up

def dfs(r, c, k):
    if not (0 <= r < R and 0 <= c < C):
        return False                 # off the grid
    if board[r][c] != word[k]:
        return False                 # wrong letter, or already in use
    if k == len(word) - 1:
        return True                  # matched the last letter
    board[r][c] = '#'                # mark: in use on this path
    found = any(dfs(r + dr, c + dc, k + 1) for dr, dc in STEPS)
    board[r][c] = word[k]            # unmark on the way back
    return found

print(any(dfs(r, c, 0) for r in range(R) for c in range(C)))   # True
```

**How it works.** Every cell is a possible start. From a cell matching `word[k]`, the search tries the four neighbours for `word[k + 1]`: a depth-first search where `k` counts the letters matched. A wrong letter or the grid edge ends that branch at once.

**Mark while on the path.** Before going deeper, the cell becomes `#`. No letter equals `#`, so the path cannot reuse it.

**Unmark on the way back.** The top-right `B` leads to `B-O-O`, but no `K` touches the second `O`: a dead end. The search backs up, restoring each letter. The bottom-right `B` then spells `BOOK` through **the same two O cells**. Had they stayed marked, the answer would wrongly be `False`. A mark means "on the current path", not "seen ever" as in a plain graph search.

**Cost.** There are rows x cols starts. Each later step has at most 3 new directions, so one start costs up to 3^L for a word of length L: **O(rows · cols · 3^L)**.

> "Word search: try every cell as a start and DFS letter by letter through the four neighbours. Mark a cell while it is on the current path and unmark it on the way back, so other paths can still use it."
