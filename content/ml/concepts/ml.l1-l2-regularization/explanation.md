**L1** and **L2** regularization both add a penalty for large weights to the loss. They differ in how they measure "large", and that changes the result: **L2 shrinks every weight a little; L1 sets some weights to exactly zero.**

Why care: "L1 vs L2?", "Lasso vs Ridge?" and "which gives sparse weights, and why?" are among the most asked ML questions.

**The two penalties.** With strength `λ` (lambda), chosen on validation data:

```text
L2 (Ridge):  loss + λ × (w1² + w2² + …)     sum of squares
L1 (Lasso):  loss + λ × (|w1| + |w2| + …)   sum of absolute values
Elastic Net: a mix of both
```

**Picture it as a budget.** A penalty is equivalent to keeping the weights inside a region. With two weights:
- the L2 region, `w1² + w2² ≤ budget`, is a **circle**;
- the L1 region, `|w1| + |w2| ≤ budget`, is a **diamond**, with its corners on the axes.

The loss has **contours**: rings of weights with equal loss, centred on the best fit without a penalty. The regularized answer is where a ring growing out from that centre **first touches** the region.

- Circle: no corners, so the touch point usually has both weights non-zero. In the lesson, w1 = 1.16 and w2 = 0.29.
- Diamond: the corners stick out, so the ring often touches a **corner**. A corner lies on an axis, so one weight is **exactly 0**. In the lesson, w1 = 1.2 and w2 = 0.

**Another view: the pull on one weight.** The L2 pull is proportional to the weight. As the weight shrinks, the pull weakens, so it gets close to zero but never lands there. The L1 pull has the same size at any weight. It pushes a small weight all the way to zero, where it stays unless the data pulls harder.

**So what?** Weights at exactly zero mean features the model ignores. L1 gives **sparse** models and does **feature selection** for free. L2 keeps every feature but with small, stable weights, which helps when features are correlated.

> L2 (Ridge) adds the sum of squared weights and shrinks all weights smoothly; L1 (Lasso) adds the sum of absolute weights and sets some exactly to zero, giving sparse models. Geometrically, the L1 diamond has corners on the axes, where a weight is zero.
