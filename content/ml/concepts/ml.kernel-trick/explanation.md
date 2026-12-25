An SVM draws a straight line between classes. The **kernel trick** lets it draw curved boundaries: it secretly works in a bigger feature space where a straight line does fit. Two knobs, **C** and **gamma**, then control how tightly that boundary follows the data.

Why care: "why can an SVM classify data that is not linearly separable?" and "what do C and gamma do?" are standard questions.

**Example.** On a number line, class B sits in the middle and class A on both sides:

```text
A: -3, -2.4, 2.2, 3     B: -1.2, -0.5, 0.4, 1.1
```

No single threshold splits them. Now add a second feature, x². The points lift onto a parabola: B lands low (at most 1.44), A lands high (at least 4.84). A flat line at height 3.1 separates them. Back on the number line, that line means "|x| below 1.77", a boundary with two cut points.

**The trick.** Building new features gets expensive fast. But SVM training and prediction only ever use **dot products** between pairs of points. A **kernel** is a function that returns the dot product in the bigger space straight from the original points. For our x² feature, x² · z² = (x · z)², so we never compute x² at all. The popular **RBF kernel** (radial basis function), exp(−gamma × distance²), acts like a similarity score and corresponds to infinitely many features.

**C: the soft margin.** Real classes overlap, so no street is perfectly empty. A soft margin lets points sit inside the street or on the wrong side, at a cost of C for each unit of violation.
- Small C: violations are cheap. The street stays wide and ignores an odd outlier.
- Large C: violations are expensive. The street narrows to fit every point and may overfit.

**gamma: reach of each point (RBF kernel).**
- Small gamma: each point influences a wide area, so the boundary is smooth.
- Large gamma: each point influences only a tiny bubble around itself. The boundary wraps around individual points and overfits.

Tune C and gamma together with cross-validation, and scale the features first, because the kernel depends on distances.

> "Kernels let an SVM separate data with a line in a bigger feature space, using only dot products computed from the original points. C trades margin width against training errors; gamma sets how local the RBF kernel is. High values of either overfit."
