**Problem.** A **matrix** is a grid of values, stored as a list of rows. Return its elements in spiral order: along the top, down the right side, back along the bottom, up the left side, then the same again further inside.

```text
1   2   3   4
5   6   7   8
9  10  11  12
```

Expected: `[1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]`

```python
def spiral(m):
    out = []
    while m and m[0]:
        out += m.pop(0)
        out += [row.pop() for row in m]
        if m and m[0]:
            out += m.pop()[::-1]
            out += [row.pop(0) for row in m[::-1]]
    return out

print(spiral([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]))
# [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]
```

**The idea.** Peel the grid like an onion. `pop` removes an item and returns it, so each edge leaves the grid as we read it:

1. `m.pop(0)` takes the **top row**.
2. `row.pop()` takes the last item of every row left: the **right side**.
3. `m.pop()[::-1]` takes the **bottom row**, reversed.
4. `row.pop(0)`, with the rows from bottom to top, takes the **left side**.

What remains is a smaller grid, so the loop repeats until nothing is left.

**Trap: the second check.** After the top and the right side, the grid may already be empty. Without `if m and m[0]`, a grid with a single row or a single column stops with an error, because `pop` finds nothing to remove.

**Good to mention.** This empties the input grid. If the caller still needs it, copy the rows first: `m = [row[:] for row in m]`. Each value is output once. `pop(0)` also shifts the items behind it, so on huge grids it is faster to leave the grid alone and move four boundaries inwards.

**Listed in public interview-prep sources:** Infosys; data scientist roles. Sources: [internshala.com](https://internshala.com/blog/infosys-coding-interview-questions-and-answers/).

> "I peel off the top row, the right column, the bottom row reversed and the left column upwards, and repeat on what is left. I check for an empty grid halfway, so single rows and columns work."
