A **matrix** is a grid of numbers arranged in rows and columns. A matrix with 2 rows and 3 columns is called "2×3". In machine learning (ML) a dataset is usually a matrix: one row per example (a house), one column per feature (size, bedrooms).

Why care: models do almost all their arithmetic as matrix multiplication, and "shapes don't match" is one of the most common errors in model code. Interviewers ask how to multiply two matrices and why the shapes must line up.

**The rule.** To compute `C = A · B`, fill each cell of `C` with a dot product (multiply matching entries, then add): cell (i, j) is **row i of A** dotted with **column j of B**.

```python
import numpy as np
A = np.array([[1, 2, 3],
              [4, 5, 6]])      # 2x3
B = np.array([[1, 0],
              [0, 1],
              [1, 1]])         # 3x2
print(A @ B)
# [[ 4  5]
#  [10 11]]
```

Cell (1, 1) is 1×1 + 2×0 + 3×1 = 4. Cell (2, 2) is 4×0 + 5×1 + 6×1 = 11.

**Why the shapes must match.** A row of `A` must have as many numbers as a column of `B`, or the dot product cannot be formed. So the **inner sizes must be equal**, and the result takes the outer sizes: (m×n) · (n×p) gives m×p. Here (2×3) · (3×2) gives 2×2. Trying `A @ A`, a (2×3) · (2×3), raises an error because 3 ≠ 2.

**Order matters.** `B @ A` is (3×2) · (2×3), which is a 3×3 matrix: a different answer. In general A · B ≠ B · A.

**Where ML uses it.** Put three houses as the rows of `X` (3×2: size, bedrooms) and the model's weights as a column `w` (2×1, values 2 and 10). Then `X @ w` is 3×1: one score per house (270, 180, 340), computed in one operation. Neural networks do the same with bigger weight matrices, which is why graphics cards, built for fast matrix multiplication, train them so quickly.

> A matrix is a grid of numbers, typically one row per example. In A·B each output cell is the dot product of a row of A and a column of B, so the inner sizes must match: (m×n)·(n×p) = m×p, and order matters.
