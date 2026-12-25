**N-Queens** asks you to place n queens on an n x n chessboard so that no two attack each other. A queen attacks every square in its **row**, its **column** and both **diagonals**.

Why care: it is the textbook backtracking problem, and "how does pruning help?" is the usual follow-up.

**One queen per row.** Two queens in one row always attack, so each row gets exactly one queen. We only choose its column, stored in `cols[r]`.

**Example (n = 4).**

```python
n = 4
cols = []            # cols[r] = column of the queen in row r

def safe(row, col):
    return all(c != col and abs(c - col) != row - r
               for r, c in enumerate(cols))

def place(row):
    if row == n:
        return True              # every row has a queen
    for col in range(n):
        if not safe(row, col):
            continue             # attacked: prune this branch
        cols.append(col)         # choose
        if place(row + 1):       # explore the next row
            return True
        cols.pop()               # un-choose
    return False                 # no column works: back up

place(0)
print(cols)   # [1, 3, 0, 2]
```

**The safety check.** A new queen at (row, col) clashes with an earlier queen at (r, c) if they share a column (`c == col`) or a diagonal. On a diagonal, the column distance equals the row distance: `abs(c - col) == row - r`.

**How the search runs.** Queen at row 0, column 0. In row 1, columns 0 and 1 are attacked, so it takes column 2. Now every square in row 2 is attacked: a **dead end**. The search backs up and moves the row-1 queen. When nothing works with column 0 in row 0, the first queen moves to column 1, and `[1, 3, 0, 2]` follows.

**Why pruning matters.** With one queen per row there are 4 x 4 x 4 x 4 = 256 possible boards. Because `safe` rejects an attacked square at once, nothing is ever built on top of a clash. The search places only **8 queens** before finding the answer. It is still exponential in the worst case, but most of the tree is cut.

> "N-Queens: backtrack row by row, trying each column. Before placing, check the column and both diagonals against earlier queens. An attacked square is skipped, so whole branches are pruned. Undo the queen when a row has no safe column."
