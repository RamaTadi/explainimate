**Gradient boosting** builds one strong model as a **sum of many small trees**, added one at a time. Each new tree is trained to fix the errors that all the trees before it still make.

Why care: gradient-boosted trees are the go-to model for tables of data, and "what does each new tree fit?" is a standard question.

**Example.** Predict house prices (illustrative, in 100k) from size, for 8 houses.

```text
start:   predict the average, 2.99 for every house     MSE 2.56
tree 1:  fits the residuals; add 0.5 x tree 1          MSE 1.17
tree 2:  fits the new residuals; add 0.5 x tree 2      MSE 0.37
...
tree 10:                                               MSE 0.01
```

MSE is the mean squared error, the average squared gap between prediction and truth.

**One round.**
1. Compute the **residuals**: actual value minus current prediction, for every row. A house priced 5.6 that the model predicts at 2.99 has a residual of +2.61.
2. Train a small tree (a few splits) to predict those residuals from the features. It learns the *leftover error*, not the price.
3. Add the tree's output to the model, multiplied by a **learning rate** such as 0.1 or 0.5.

The model after three rounds is literally `average + 0.5 × tree1 + 0.5 × tree2 + 0.5 × tree3`.

**Why "gradient".** For squared error, the residual is exactly the negative gradient of the loss with respect to the prediction: it points the way the prediction should move. So each tree is one **gradient-descent step**, taken on the predictions instead of on weights. For other losses, such as log loss in classification, each tree fits that loss's negative gradient instead; these are called pseudo-residuals.

**The learning rate** is the step size. Adding only part of each tree means no single tree dominates; a small rate needs more trees but usually generalises better.

**The risk.** Every tree reduces the training error further, so boosting mainly **reduces bias**. With too many trees it starts fitting noise. Choose the number of trees with early stopping: stop when the error on a validation set stops improving.

> "Gradient boosting starts from a simple prediction and adds small trees one at a time. Each tree fits the residuals, which are the negative gradient of the loss, and is added scaled by a learning rate. Use early stopping to pick the number of trees."
