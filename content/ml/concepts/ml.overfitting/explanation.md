A model **overfits** when it learns the quirks of its training data so closely that it does worse on new data. It has memorized instead of learned.

Why care: overfitting is the most common reason a model that looked great in development fails in real use, and "what is overfitting and how do you detect it?" is a classic first interview question.

**The smallest example.** Ten training points follow a smooth wave plus a little **noise**: random wobble from measurement and chance. Fit three models and measure the average squared error (illustrative numbers):

| model | adjustable numbers | train error | test error |
|---|---|---|---|
| straight line | 2 | 0.38 | 0.21 |
| gentle curve | 4 | 0.05 | 0.04 |
| very bendy curve | 10 | 0.00 | 0.48 |

The bendy curve hits every training point exactly, yet it is the worst on the nine new test points.

**Why it happens.** Each training point is the true pattern plus noise. A model with enough flexibility, here one adjustable number per point, can bend to fit the noise as well. But noise is random: new data has different noise. So every bend the model made to chase old noise becomes an error on new data.

**How to detect it.** Never judge a model on the data it trained on. Compare training error with error on held-out data (the test set, or a validation set used during development). Low training error with much higher held-out error is the signature of overfitting. A model that is bad on both is underfitting, a different problem.

**How to fix it.**
- Get more training data, so the noise averages out.
- Use a simpler model, or fewer features.
- **Regularization**: add a penalty for extreme parameter values, which keeps the fit smooth.
- Early stopping: stop training when held-out error stops improving.

An experienced engineer also checks that held-out data is truly unseen. If test rows leaked into training, a badly overfit model can look perfect.

> "Overfitting is when a model learns the noise in its training data instead of the pattern, so it does well on training data and badly on new data. I detect it by comparing training error with validation or test error, and fix it with more data, a simpler model, regularization or early stopping."
