A model's **capacity**, or complexity, is how many different shapes it can take. A model with low capacity can only draw simple patterns. A model with high capacity can bend to fit almost anything, including noise.

Why care: choosing capacity is the everyday decision behind "is my model too simple or too complex?", and interviewers ask how complexity affects error.

**The smallest example.** Fit the same ten noisy points from a smooth wave with curves of rising **degree**: the highest power of x the curve may use. Degree 1 is a straight line; degree 3 can make one S-shaped bend. Average squared error (illustrative numbers):

| degree | train error | test error |
|---|---|---|
| 0 (flat line) | 0.71 | 0.66 |
| 1 | 0.38 | 0.21 |
| 3 | 0.05 | 0.04 |
| 6 | 0.01 | 0.15 |
| 9 | 0.00 | 0.48 |

**Why it behaves this way.** Each step up in degree adds an adjustable number, so the curve can always match the training points at least as well as before. Training error can only go down. Test error follows a **U shape**. At first, extra capacity lets the model capture the real pattern, so test error falls. Past the sweet spot, the extra capacity is spent fitting the noise in the training points, and test error rises. Left of the sweet spot is underfitting; right of it is overfitting.

**Capacity knobs in other models.**
- decision tree: how deep it may grow;
- neural network: number of layers and neurons;
- any model: how many input features it gets.

**Regularization**, a penalty on extreme parameter values, lowers capacity without changing the model type.

**How to choose.** Never pick capacity by training error: it always prefers the most complex model. Try several settings, and choose the one with the lowest error on a **validation set**, data held out for these choices. Keep the test set for one final check, so it stays an honest estimate.

> "Capacity is how flexible a model is. Raising it always lowers training error, but test error is U-shaped: too little underfits, too much overfits. I tune capacity, such as depth, degree or regularization strength, on validation error."
