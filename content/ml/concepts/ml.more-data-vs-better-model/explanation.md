A weak model has three big levers: **more data**, a **bigger model**, or **better features**. Each one only fixes one kind of problem, and the learning curve tells you which.

Why care: "your model underperforms, what do you try first?" is one of the most common practical interview questions. More data can take weeks to collect, so guessing wrong is expensive.

**Step 1: draw the learning curve.** Retrain on growing slices of your data, say 100, 200, 500 and 1,000 examples, and plot training and validation error for each. This is cheap compared with any of the three fixes.

**Step 2: read the gap.**
- **Big gap, validation error still falling.** High variance: more data will keep closing the gap. Regularization or a simpler model are cheaper things to try first.
- **Both curves flat, close together, above your goal.** High bias. The model has already learned all it can, and adding data changes nothing. Do not spend money on labelling.

**Step 3: high bias? Bigger model or better features.** Find out which with a cheap test: train a **bigger, more flexible model**, or the same model with less regularization.
- **Training error drops**: the old model was too simple. Keep the bigger one, then redraw the curve to check the new gap.
- **Training error barely moves**, even for a very flexible model: the inputs do not contain the information needed. You need **better features**, or cleaner labels. Error analysis of the mistakes shows what information is missing: for example, a fraud model that keeps missing first-time customers needs features that describe a new account.

**The fork, in one line.** Gap still closing: more data. Converged high: bigger model. Bigger model still cannot fit the training data: better features.

**Experienced vs inexperienced.** An inexperienced engineer says "get more data" or "use a deep network" by reflex. An experienced one spends an hour on the learning curve first, because it can save weeks spent on the wrong fix.

> "I'd plot learning curves first. A large gap that is still closing says more data or regularization will help. Converged curves above the goal mean high bias, so I'd try a more flexible model; if even that can't fit the training data, the features lack signal and I'd work on features, guided by error analysis."
