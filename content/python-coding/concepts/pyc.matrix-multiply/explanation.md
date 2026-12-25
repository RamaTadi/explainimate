**Problem.** Multiply two matrices, given as lists of rows, without a library.

```text
A = [[2, 0, 1],       B = [[1, 4],       expected:
     [1, 3, 2]]            [2, 0],       [[5, 9],
                           [3, 1]]        [13, 6]]
```

```python
def multiply(A, B):
    C = [[0] * len(B[0]) for _ in A]
    for i in range(len(A)):
        for j in range(len(B[0])):
            for k in range(len(B)):
                C[i][j] += A[i][k] * B[k][j]
    return C

A = [[2, 0, 1], [1, 3, 2]]
B = [[1, 4], [2, 0], [3, 1]]
print(multiply(A, B))   # [[5, 9], [13, 6]]
```

**The idea.** The cell in row `i` and column `j` of the answer uses **row i of A** and **column j of B**. Multiply them position by position and add the products. For the top-left cell: 2×1 + 0×2 + 1×3 = 5.

Each loop has one job: `i` picks the row of A, `j` picks the column of B, and `k` walks along both at the same time.

This needs as many columns in A as rows in B. Say that you would check `len(A[0]) == len(B)` first and raise a `ValueError` if it fails. A 2×3 matrix times a 3×2 matrix gives a 2×2 matrix.

**Trap: building the empty result with `[[0] * 2] * 2`.** That does not create two rows. It creates **one** row and points to it twice, so writing to the first row also changes the second. Here the result would be `[[18, 15], [18, 15]]`. The list comprehension builds a new row each time.

**Cost.** For two n × n matrices the three loops run n × n × n times, so O(n³). In real work use NumPy's `A @ B`, which does the same much faster.

> "Each result cell is a row of A times a column of B, added up. So three loops: row, column, and the position along both. That is O(n³) for square matrices, and I create a fresh list for every result row."
