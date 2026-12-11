**Logistic regression** is a model for yes/no questions. It computes a straight-line score, then squashes it into a **probability** between 0 and 1.

Why care: it is the standard first classifier, and interviewers love "why is it called regression if it classifies?"

**Why not plain linear regression?** Label pass as 1 and fail as 0 and fit a line: it predicts values like −0.2 or 1.27. Those cannot be probabilities.

**Step 1: a linear score.** Exactly like linear regression, take a weighted sum of the features plus a bias. With several features this is a dot product, `w · x`:

```text
z = w · x + b        e.g.  z = 1.5 × hours − 6
```

The score `z` can be any number, negative or positive.

**Step 2: the sigmoid.** Pass `z` through the **sigmoid**, an S-shaped curve:

```python
import math
def sigmoid(z):
    return 1 / (1 + math.exp(-z))

for hours in [2, 4, 5, 6]:
    print(hours, round(sigmoid(1.5 * hours - 6), 2))
# 2 0.05   4 0.5   5 0.82   6 0.95
```

Large positive scores give probabilities near 1, large negative scores near 0, and `z = 0` gives exactly 0.5.

**Step 3: a decision.** Predict "yes" when `p ≥ 0.5`. That happens exactly when `z ≥ 0`, so the **decision boundary**, where the model switches its answer, is where `w · x + b = 0`. Here that is 4 hours. With two features it is a straight line through the plane; with more, a flat surface.

**Why "regression"?** It predicts a number, the probability, from a linear score. The yes/no only appears when you apply a threshold. You can move that threshold when one kind of mistake costs more.

**Training.** The weights are learned with gradient descent by minimizing **log loss**, which punishes confident wrong probabilities, rather than mean squared error. That is the next concept.

> Logistic regression computes a linear score of the features and passes it through the sigmoid to get a probability between 0 and 1. Thresholding it, usually at 0.5, gives a straight-line decision boundary. It is trained by minimizing log loss.
