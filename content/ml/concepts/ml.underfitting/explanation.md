A model **underfits** when it is too simple to capture the pattern in the data. It is wrong on the training data and just as wrong on new data.

Why care: underfitting is the opposite failure to overfitting, and interviewers often ask you to tell the two apart from the numbers alone.

**The smallest example.** Twelve points form a U shape: high on both ends, low in the middle. Fit a straight line and a curve, then measure the average squared error (illustrative numbers):

| model | train error | test error |
|---|---|---|
| straight line | 8.85 | 8.40 |
| curve (adds an x-squared feature) | 0.54 | 0.63 |

The best straight line is nearly flat. It sits too low at both ends and too high in the middle, and no amount of tuning can bend it.

**Why it happens.** A model can only produce the shapes its form allows. A straight line has two adjustable numbers, slope and intercept, and neither makes it curve. When the real pattern needs a shape the model cannot make, the error stays high everywhere. The model is not memorizing anything, so new data is no harder for it than training data.

**How to recognise it.** Look at both errors together:
- **Underfit**: training error high, test error about the same.
- **Overfit**: training error low, test error much higher.
- **Good fit**: both low and close together.

The key clue is that the training error itself is bad. If the model cannot even fit the data it studied, the problem is the model, not the test set.

**How to fix it.** Give the model more ability to fit:
- a more flexible model (a curve instead of a line, a deeper tree);
- better features, such as adding x squared here;
- less **regularization**, the penalty that keeps a model simple;
- train longer, if training stopped before the error settled.

More data does **not** fix underfitting. A thousand points on a U still get a flat line.

> "Underfitting means the model is too simple to capture the pattern, so error is high on both training and test data with little gap. I'd fix it with a more flexible model, better features or less regularization; more data won't help."
