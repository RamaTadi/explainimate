A **support vector machine (SVM)** separates two classes with a straight line, and of all the lines that work, it picks the one that stays **as far as possible from both classes**.

Why care: "what is a support vector?" and "what is the margin?" are standard fresher questions.

**The problem.** Two classes of points can often be split by many different lines. Each gets the training data 100% right. But a line that passes very close to some points is fragile: a new point that lands slightly to one side is misclassified.

**The margin.** Picture the widest empty street you can run between the two classes, with the boundary line down its middle.
- The **margin** is the distance from the line to the nearest training points, half the street's width.
- An SVM chooses the line with the **largest margin**. That is why it is called a maximum-margin classifier.

With more features the line becomes a flat plane called a hyperplane; the idea is the same.

**Support vectors.** The points sitting on the edges of the street are the **support vectors**. They alone decide where the street goes. Move or delete any other point, as long as it stays outside the street, and the boundary does not change. This is the difference from logistic regression, whose line is fitted using every training point.

**Example.** On the plot in the lesson, a line hugging the left class leaves a gap of 0.3 units on one side. Another, tilted line leaves 0.6. The maximum-margin line leaves almost 2 units on each side, touching exactly three points: those three are the support vectors.

**Predicting.** For a new point, the SVM checks which side of the line it falls on.

**Why a wide margin helps.** New data never lands exactly on old points. The widest street leaves the most room for that wobble on both sides, so it tends to generalise better to unseen data.

**When the classes overlap.** No street is completely empty then. A **soft margin** lets a few points inside or across the street, with a penalty; that, and curved boundaries, come next with kernels.

> "An SVM picks the separating line, or hyperplane, with the widest margin to the nearest points of each class. Those nearest points are the support vectors; they alone fix the boundary, and the wide margin helps it generalise."
