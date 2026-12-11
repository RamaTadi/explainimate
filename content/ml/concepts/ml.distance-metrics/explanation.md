A **distance metric** is a rule that turns two feature vectors (lists of numbers describing two examples) into one number: how different they are. Models such as k-nearest neighbours and k-means are built entirely on it, so the metric you pick changes their answers.

Why care: "Euclidean vs cosine distance?" is a common fresher question, and choosing the wrong one silently ruins a nearest-neighbour search.

**Example.** Take `a = (2, 1)` and `b = (6, 3)`. The differences per feature are 4 and 2.

```text
Euclidean  sqrt(4² + 2²)        = 4.47
Manhattan  |4| + |2|            = 6
cosine     1 - (a·b)/(|a| |b|)  = 1 - 15/15 = 0
```

**The three rules.**
- **Euclidean** is the straight-line length between the points, the ruler distance. It squares each difference, so one big difference dominates.
- **Manhattan** adds the differences along each axis, like walking city blocks where you can only go along streets. A single large difference counts less than in Euclidean.
- **Cosine** looks only at the angle between the two vectors drawn from the origin. Cosine similarity is the cosine of that angle: 1 when they point the same way, 0 when they are at right angles. Cosine distance is 1 minus that.

**Why they disagree.** Here `b` is exactly 3 × `a`. It points in the same direction, only longer. Euclidean and Manhattan say the points are far apart. Cosine says they are identical, because it **ignores length and compares direction**. A point such as `(1, 2)` is close to `a` by Euclidean distance (1.41), but at a 37° angle, so cosine calls it less similar than `b`.

**Choosing one.**
- Use Euclidean as the default for numeric features where amounts matter, such as height and weight.
- Use Manhattan when features are on a grid or you want single large differences to count less.
- Use cosine when only direction matters: word counts of a short and a long article on the same topic, or embeddings (learned vectors for words and items).

For Euclidean and Manhattan, **scale the features first**. Otherwise a feature in large units, like salary, outweighs one in small units, like age.

> "Euclidean is straight-line distance, Manhattan sums the per-axis differences, and cosine compares only the angle between vectors. Use cosine when direction matters and length does not, as with text or embeddings, and scale features for the others."
