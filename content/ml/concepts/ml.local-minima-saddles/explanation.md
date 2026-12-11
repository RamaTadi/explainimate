Gradient descent stops wherever the loss is **flat**. Flat usually means "the bottom", but not always.

Why care: "Does gradient descent always find the best answer?" is a common question, and the honest answer is "only when the loss is convex".

**Recap.** Gradient descent moves each weight a small step against the slope of the loss: `w ← w − learning_rate × slope`. When the slope is zero, the step is zero, and training stops moving.

**Three kinds of flat point.**
- **Global minimum**: the lowest loss anywhere. These are the best weights.
- **Local minimum**: lower than everything nearby, but not the lowest overall. A ball that rolls in sees slope zero on every side and stays.
- **Saddle point**: flat, but it is a valley floor along one weight and a hilltop along another, like a horse saddle. Steps stall there, yet it is not a minimum.

**Example.** Picture a loss over one weight with two dips. Start on the far left and gradient descent rolls into the shallow dip and stops at loss 2.71. Start in the middle and the same rule reaches the deep dip at loss 0.57. Same rule, different start, different answer.

**Convex means no traps.** A loss is **convex** if it is a single bowl: a straight line between any two points on the curve stays above the curve. A convex loss has no false bottoms and no saddles, so gradient descent with a small enough learning rate reaches the global minimum from any start. Linear regression with squared error is convex.

**Non-convex in practice.** Neural networks have bumpy, non-convex losses. Even so, they train well:
- With many weights, most flat points are saddles, and a small push rolls off them.
- Noise from **mini-batches** (gradients measured on small random chunks of data) and **momentum** (steps that keep some of their earlier speed) carry the weights over small bumps.
- Many local minima are about as good as the best one, so people judge the result on validation data.
- Training from several random starts and keeping the best is a simple safeguard.

> Gradient descent stops wherever the slope is zero. On a convex loss that is the global minimum from any start; on a non-convex loss, like a neural network's, it can stall in a local minimum or at a saddle point, so the start and the optimizer matter.
