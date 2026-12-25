Linear regression makes a few assumptions about its **errors**. When they hold, its weights and error bars can be trusted. When they break, the leftovers of the fit show a pattern.

Why care: "What are the assumptions of linear regression?" and "What is multicollinearity?" are standard interview questions.

**Residuals.** A **residual** is one row's error: actual value minus predicted value. Plot each residual against the prediction. This **residual plot** is the main check.

**The assumptions, and what breaks them.**
- **Linearity.** The target really is a weighted sum of the features. If the residual plot shows a **curve**, such as a U shape, the relationship bends. Fix: add curved features such as `x²`, or transform a feature.
- **Constant spread.** Errors are about the same size everywhere. If the plot **fans out**, big predictions have big errors. Fix: often model the log of the target.
- **Independent errors.** One row's error says nothing about the next. Time-ordered data, such as daily sales, often breaks this.
- **Roughly normal errors.** Errors form a bell shape. This matters mainly for p-values and confidence intervals, not for the predictions.

A healthy residual plot is a **random cloud** of even width around zero: nothing left for the line to explain.

**Multicollinearity.** This means two features carry nearly the same information, like a house's size and its number of rooms. The model can shift credit between them freely. Refit on slightly different samples and the weights swing:

```text
sample A:  size 1.05   rooms  0.92   prediction 1.99
sample B:  size 3.13   rooms -1.12   prediction 1.99
sample C:  size -0.60  rooms  2.72   prediction 2.08
```

The predictions barely move, but no single weight can be read as "the effect of size". Fixes: drop one feature, combine them into one, or use ridge regression, which penalizes large weights and keeps them stable.

> Linear regression assumes a linear relationship and independent errors with constant spread, roughly normal for p-values. Check with residual plots: a curve means non-linearity, a fan means uneven spread. Multicollinearity makes individual coefficients unstable, though predictions stay fine.
