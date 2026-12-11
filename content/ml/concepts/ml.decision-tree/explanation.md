A **decision tree** is a model that predicts by asking a short chain of yes/no questions about an example, like a flowchart. The answers lead to an end point, called a **leaf**, and the leaf holds the prediction.

Why care: trees are easy to read and explain, need little data preparation, and are the building block of random forests and boosted trees, the models that win most competitions on table-shaped data.

**The smallest example.** Predict whether a house is cheap, mid-priced or expensive (illustrative tree):

```text
size > 100 m²?
├── no  → cheap
└── yes → near a station?
          ├── no  → mid
          └── yes → expensive
```

A house of 120 m², a 5-minute walk from a station, answers "yes" then "yes" and lands in the **expensive** leaf. A 70 m² house stops after one question: **cheap**. Different examples can take paths of different lengths.

**How it predicts.** Every prediction starts at the top question, the **root**. Each question tests one feature against a threshold ("size > 100?"), and the answer picks the left or right branch. This repeats until a leaf is reached.

**Where the leaf answers come from.** The tree is learned from training data. During training, every training example is sent down the same questions, so each leaf collects the examples that end there. The leaf then stores:
- for **classification** (predicting a category): the most common class among its examples, a majority vote;
- for **regression** (predicting a number): the average of their values, for example "€420k" for the expensive leaf.

So the same tree shape does both jobs; only what the leaf stores changes.

**How the questions are chosen.** Training picks, at each step, the question that splits the examples into the most clean, unmixed groups. Later lessons cover how "clean" is measured and why a tree that keeps asking questions can memorise its training data.

**Trade-offs.** Trees are easy to explain, handle numbers and categories, and need no feature scaling. But a single tree is unstable: a small change in the data can change its questions. That is why practitioners usually combine many trees.

> "A decision tree routes an example through yes/no questions on its features until it reaches a leaf. The leaf predicts the majority class of its training examples for classification, or their average for regression."
