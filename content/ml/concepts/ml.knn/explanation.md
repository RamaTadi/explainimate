**k-nearest neighbours (kNN)** classifies a new point by looking at the **k training points closest to it** and letting them vote. Whatever most of them are, the new point is predicted to be.

Why care: it is the simplest model to explain, and "how does kNN work, and how do you choose k?" is a standard fresher question.

**Example.** Each training point has two features (two numbers, so it sits on a 2D plot) and a label, class A or class B. A new, unlabelled point arrives:

```text
k = 1  nearest: B              -> predict B
k = 3  nearest: B, A, A        -> predict A  (2 votes to 1)
k = 5  nearest: B, A, A, B, A  -> predict A  (3 votes to 2)
```

**How it works.**
1. "Training" is just storing the labelled points. Nothing is learned in advance.
2. To predict, measure the distance from the new point to every stored point. Usually this is the straight-line (Euclidean) distance.
3. Take the k closest points. For classification, predict the majority class. For regression (predicting a number), predict the average of their values.

**k is the knob.** With `k = 1`, the prediction copies a single neighbour. One noisy or mislabelled point can flip it, and the border between the classes becomes jagged: the model **overfits**. As k grows, each vote covers a wider area and the border smooths. With k equal to the whole training set, every new point gets the most common class: the model **underfits**.

**Choosing k.** Try several values and keep the one with the best score on a validation set (data held back from training). With two classes, use an odd k so a vote can never tie.

**Two practical points.**
- Distance mixes the features together, so **scale them first**. Otherwise a feature measured in thousands, like income, drowns one measured in single digits.
- The work moves to prediction time. Every prediction compares the new point against all stored points, which gets slow on big datasets.

> "kNN stores the training data and predicts from the k closest points: a majority vote for classification, an average for regression. Small k overfits to noisy points, large k underfits; pick k by validation and scale the features first."
