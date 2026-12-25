A model has two kinds of settings. **Parameters** are learned from the data during training. **Hyperparameters** are chosen by you before training starts, and training never changes them.

Why care: "parameter vs hyperparameter?" and "name three hyperparameters" are standard fresher questions, and the follow-up, "how do you choose them?", tests whether you know about validation data.

**Parameters: the dials inside.** In a line, price = w × size + b, the slope `w` and intercept `b` are parameters. In a neural network, the millions of weights are parameters. Training adjusts them automatically to reduce the error.

**Hyperparameters: the knobs outside.** They control *how* training happens or *how complex* the model may be:

- **learning rate**: how big each training step is;
- **number of training rounds** (epochs, full passes over the data);
- **max depth** of a decision tree (a flowchart of yes/no questions): how many questions in a row it may ask;
- **k** in k-nearest neighbours: how many similar examples vote on the answer;
- **regularisation strength**: how hard the model is punished for being complex.

**Choosing them.** Training cannot pick a hyperparameter, so you try several values, train one model for each, and score each on **validation data**: examples held back from training.

```python
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = load_breast_cancer(return_X_y=True)
X_tr, X_val, y_tr, y_val = train_test_split(X, y, test_size=0.3, random_state=0)
for depth in [1, 2, 4, None]:          # None = no limit
    m = DecisionTreeClassifier(max_depth=depth, random_state=0).fit(X_tr, y_tr)
    print(depth, round(m.score(X_tr, y_tr), 3), round(m.score(X_val, y_val), 3))
# depth, training accuracy, validation accuracy
# 1 0.93 0.895
# 2 0.96 0.947
# 4 0.977 0.947
# None 1.0 0.912
```

The unlimited tree is perfect on its training data and worse on new data: it memorised. Depth 2 is the best choice: top validation score, and simpler than depth 4. The rule: **judge hyperparameters on validation data, never on training data**, and keep a separate test set for the final, untouched score.

> Parameters, such as weights or a line's slope, are learned from data during training. Hyperparameters, such as learning rate, number of epochs or tree depth, are set before training and tuned by comparing models on validation data.
