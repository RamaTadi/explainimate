A **hyperparameter** is a setting you choose before training, such as the learning rate or the maximum tree depth. Training learns the **parameters** (the weights); it never learns hyperparameters. **Tuning** means trying several hyperparameter settings and keeping the one that scores best.

Why care: "how do you tune a model?" and "grid search or random search?" are common interview questions, and good tuning is often worth several points of accuracy.

**The tuning loop.**
1. Pick a setting to try.
2. Score it with **cross-validation** on the training data (never on the test set).
3. Repeat, keep the setting with the best average score.
4. Retrain the winner on all the training data, then score the test set once.

**Grid search** tries every combination of a short list of values. Three learning rates × three depths = 9 trials.

**Random search** samples each hyperparameter at random from a range, for a fixed number of trials, for example 9.

```python
from sklearn.model_selection import GridSearchCV, RandomizedSearchCV
GridSearchCV(model, {"learning_rate": [0.01, 0.1, 1], "max_depth": [2, 4, 8]}, cv=5)
RandomizedSearchCV(model, ranges, n_iter=9, cv=5)  # ranges = distributions to sample
```

**Why random usually wins.** In most models only one or two hyperparameters matter a lot. Suppose the learning rate matters and depth barely does. The 9 grid trials test only **3 distinct learning rates**, each repeated 3 times with different depths, which teaches almost nothing. The 9 random trials test **9 distinct learning rates**, so one is much more likely to land near the best value. Same cost, better coverage of the axis that matters.

**Grid search also explodes.** 5 values for each of 4 hyperparameters is 5⁴ = 625 combinations, and with 5-fold cross-validation that is 3,125 trainings. Random search lets you fix the budget yourself.

**Practical recipe.** Search wide ranges at random, on a log scale for things like learning rate (0.001, 0.01, 0.1 all get a fair chance). Then narrow the range around the best results and search again. Grid search is fine when there are only one or two hyperparameters with a few sensible values.

> "Tune hyperparameters by scoring settings with cross-validation and keeping the best. Random search usually beats grid search at the same budget, because only a few hyperparameters matter and random trials try many more distinct values of each."
