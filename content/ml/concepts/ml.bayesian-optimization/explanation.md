**Bayesian optimization** is a way to tune hyperparameters that learns from every trial it has already run, so each new trial is chosen on purpose instead of at random.

Why care: one tuning trial means training and cross-validating a model, which can take minutes or hours. Grid and random search ignore what earlier trials showed; choosing smartly saves budget.

**The loop.**
1. Run a few random trials to start. Each gives one point: a setting and its validation score.
2. Fit a **surrogate model**: a cheap stand-in for the real score that, for every setting, gives a **guess** of the score and an **uncertainty** (how unsure the guess is). Near tried settings the uncertainty is small; in unexplored gaps it is large. A common choice is a Gaussian process, a model that draws a smooth curve through the points with an error band around it.
3. Pick the next trial with an **acquisition function**, a rule that scores how promising each setting is. A simple one is the **upper confidence bound**: guess + 2 × uncertainty. Its highest point is either near the best score so far (**exploit**) or in a big unknown gap (**explore**).
4. Run the real trial, add the point, refit the surrogate, repeat.

**A worked run** (illustrative, one hyperparameter). Three starting trials score at most 0.73. The surrogate is very unsure about the far right, so the first pick goes there: it scores only 0.70, and that gap is now ruled out. The next picks move into the region between the good trials and reach 0.84, the true best, after only 7 trials in total.

```python
import optuna  # a popular tuning library
study = optuna.create_study(direction="maximize")
study.optimize(objective, n_trials=30)  # objective(trial) returns the CV score
```

Optuna's default uses a different surrogate than a Gaussian process, but the loop is the same.

**Trade-offs.**
- Fewer trials than random search for the same result, so it shines when each trial is expensive.
- Each pick depends on the previous results, so trials run mostly one after another rather than all in parallel.
- With very many hyperparameters the surrogate guesses less well.

> "Bayesian optimization fits a surrogate model of score versus hyperparameters, with uncertainty, then tries the setting with the best guess-plus-uncertainty. It balances exploiting good regions and exploring unknown ones, so it needs fewer expensive trials than random search."
