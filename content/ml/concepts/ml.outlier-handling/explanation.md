Handling an outlier, a value far from the rest, is two separate jobs: **detect** it, then **decide** what it means. Most mistakes come from skipping the second job.

Why care: one bad row can drag a whole model off course, but deleting the wrong extreme value can delete exactly what you wanted to predict. "How do you handle outliers, and when would you keep one?" is a common question.

**The example.** Ten house prices, in thousands. One was typed with an extra zero:

```python
price = [112, 138, 180, 188, 1800, 220, 233, 262, 261, 303]
```

A straight line fitted to size and price gets pulled up and flattened by that one row.

**Detecting it.**
- **z-score**: how many standard deviations a value is from the mean. A common rule flags z above 3. Here 1,800 scores only 2.98, so it is missed. The outlier inflated the mean and the spread it is measured against. With only 10 rows, no z-score can go above 3.
- **Box plot (IQR rule)**: the box covers the middle half of the values; its width is the IQR (interquartile range). Values more than 1.5 box-widths past the box are flagged. The upper fence is 381, and 1,800 is far past it. This rule uses only the middle values, so the outlier cannot hide.

**Deciding: ask why it is there.**
- **A data error** (typo, wrong unit, broken sensor): fix it if you can find the true value, otherwise drop the row.
- **A real but extreme value** (a genuine mansion): keep it, but limit its pull. **Cap** it at a limit such as the fence, use a log scale for heavily skewed values like prices or incomes, or train with a loss that punishes big errors less.
- **The thing you are predicting** (a fraud, a machine failure): never remove it. The rare cases are the signal.

**Verify the choice.** Compare validation error with and without the treatment, and write down what you changed. Apply the same rule to new data at prediction time.

> "I detect outliers with an IQR rule or z-scores, plus a plot, then ask whether each is an error or a real extreme. Errors I fix or drop; real extremes I keep but cap or transform; and I never drop the rare events I'm trying to predict."
