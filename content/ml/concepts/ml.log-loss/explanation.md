**Log loss** scores a probability by how much it trusted the right answer: take the probability the model gave to the **true** class, and compute −log of it. It is also called **cross-entropy**.

Why care: it is the loss that trains logistic regression and most classifiers, and "why log loss rather than accuracy or MSE?" is a classic question.

**Example.** An email really is spam. The model outputs p(spam):

```python
import math
for p in [0.95, 0.5, 0.05, 0.01]:
    print(p, round(-math.log(p), 2))
# 0.95 0.05    0.5 0.69    0.05 3.0    0.01 4.61
```

- Confident and right (0.95): almost free.
- Unsure (0.5): a moderate cost.
- **Confident and wrong** (0.05): about sixty times the cost of being confidently right, and it grows without limit as p approaches 0.

If the email were not spam, you would use the probability of "not spam", `1 − p`. Over a dataset, log loss is the **average** of these costs. For binary labels `y` of 0 or 1 it is written `−[y·log p + (1 − y)·log(1 − p)]`.

**Why not accuracy?** Accuracy only changes when a prediction crosses the decision threshold. A model that says 0.55 and one that says 0.95 are both simply "right". A small change to the weights usually leaves accuracy unchanged, so gradient descent gets **no slope** to follow. Log loss tells them apart (0.60 vs 0.05) and changes smoothly with every weight.

**Why not mean squared error?** On probabilities, squared error is at most 1: a confident wrong 0.01 costs only 0.98, versus 4.61 for log loss. Combined with the sigmoid it also gives tiny gradients when the model is badly wrong and a bumpy, non-convex loss. Log loss gives logistic regression a **convex** loss: one bowl, so gradient descent finds the best weights.

**Where it comes from.** Minimizing log loss is the same as making the observed labels as probable as possible under the model, called maximum likelihood.

> Log loss is the average of −log of the probability given to the true class. It is near zero for confident correct predictions and very large for confident wrong ones. Unlike accuracy it is smooth enough to train with, and unlike MSE it keeps logistic regression convex.
