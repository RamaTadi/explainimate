**Softmax** turns a list of raw scores, one per class, into probabilities that are all positive and **sum to 1**. It is how a model picks one answer out of several classes.

Why care: "Sigmoid vs softmax?" and "Which output and loss for binary, multi-class and regression?" are common fresher questions.

**The setup.** To tell cats, dogs and birds apart, give each class its own linear score, a weighted sum of the features plus a bias. These raw scores are called **logits**. They can be any number, so they are not probabilities yet.

**Two steps: exponentiate, then divide by the total.**

```python
import math
scores = {"cat": 2.0, "dog": 1.0, "bird": 0.1}
e = {k: math.exp(v) for k, v in scores.items()}   # 7.39, 2.72, 1.11
total = sum(e.values())                            # 11.21
print({k: round(v / total, 2) for k, v in e.items()})
# {'cat': 0.66, 'dog': 0.24, 'bird': 0.1}
```

Raising `e` to each score makes it positive and widens the gaps. Dividing by the total turns them into shares that add up to 1. The model predicts the largest: cat.

**The classes compete.** All shares come from one total. Raise only the cat score to 3.0 and cat climbs to 0.84 while dog falls to 0.11, though the dog score never changed.

**The matching loss.** Softmax is trained with **cross-entropy**, the multi-class form of log loss: −log of the probability given to the true class. If the photo is a cat, the loss is −log(0.66) = 0.42.

**Sigmoid vs softmax.** With two classes, softmax on the scores `[1.5, 0]` gives 0.82 and 0.18, exactly the sigmoid of 1.5. So the sigmoid is softmax for two classes, written with one score.

**Match the output to the problem.**
- Predict a number: one plain output, **mean squared error**.
- Yes or no: one **sigmoid** output, log loss.
- Exactly one of several classes: **softmax**, cross-entropy.

> Softmax exponentiates one score per class and divides by the total, giving probabilities that sum to 1; it is trained with cross-entropy. The sigmoid is its two-class case. Use MSE for regression, sigmoid with log loss for binary, softmax with cross-entropy for multi-class.
