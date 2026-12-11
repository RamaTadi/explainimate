A linear model draws straight lines. But give it a new column, **x²**, and the same model draws a curve.

Why care: "How can a linear model fit a curve?" is a common question, and the answer shows what "linear" really means.

**The problem.** Some data bends: values fall, then rise again. Linear regression on one input `x` can only fit `y = w × x + b`, a straight line. It misses at both ends and in the middle.

**The trick: change the columns, not the model.** Square each `x` and add the result as a new feature. A power of an existing feature is called a **polynomial feature**. Then fit ordinary linear regression on both columns:

```python
import numpy as np
from sklearn.linear_model import LinearRegression
x = np.array([0.5, 1.2, 2.0, 2.8, 3.5, 4.3, 5.0, 5.7])
y = np.array([4.12, 2.2, 2.0, 1.34, 2.43, 2.86, 4.85, 6.18])
X = np.column_stack([x, x**2])          # columns: x and x squared
model = LinearRegression().fit(X, y)
print(model.coef_.round(2), round(model.intercept_, 2))
# [-2.59  0.5 ] 5.02   ->  y = 0.5·x² − 2.59·x + 5.02
```

The training error (mean squared error) falls from 1.68 for the straight line to 0.10 for the curve.

**Why it is still "linear".** The model still multiplies each column by a weight and adds them up. It is curved in `x` but **linear in the weights**. So least squares trains it exactly as before. The curve comes from the features.

**The catch: degree is complexity.** The highest power you add is the **degree**. Add `x³`, `x⁴` … up to `x⁷` and, with eight weights for eight points, the curve passes through every training point: training error 0. But it wiggles between them, and its error on fresh test points rises from 0.07 (degree 2) to 0.59. That is overfitting: fitting the noise, not the pattern.

**Rule of thumb.** Treat the degree as a hyperparameter: try a few and keep the one with the lowest validation error. In practice, scikit-learn's `PolynomialFeatures` builds the power columns for you.

> A linear model fits curves when you add polynomial features such as x². It stays linear in its weights, so it trains the same way. The degree controls complexity, so pick it on validation data to avoid overfitting.
