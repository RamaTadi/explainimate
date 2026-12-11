Real tables have blank cells: a customer skipped the age field, a sensor dropped a reading. **Most models cannot do maths with a blank**, so you must decide what to do with each one before training.

Why care: "how do you handle missing data?" is one of the most common fresher interview questions, and a careless answer can quietly bias a model.

**Example.** Six customers' ages, two of them blank:

```text
age:          25  31  ?   29  80  ?
drop rows:    25  31      29  80        (lost 2 of 6 rows)
fill mean:    25  31  41  29  80  41    (mean pulled up by the 80)
fill median:  25  31  30  29  80  30    (median = middle value)
missing flag:  0   0  1    0   0  1     (a new column: was it blank?)
```

**The options.**
- **Drop the rows.** Simple, but you throw data away. Worse, if the blanks are not random (say, older customers skip the age field), the rows you keep no longer represent everyone.
- **Fill with the mean** (the average). Fine for evenly spread data, but one extreme value drags it: the single 80-year-old pulls the fill to about 41, older than almost everyone.
- **Fill with the median** (the middle value when sorted). One extreme value barely moves it, so it is the safer default. For a category column, fill with the most common value or a separate "missing" category.
- **Add a missing flag.** A new 0/1 column that records whether the value was blank. The blank itself can be a signal, for example people who hide their income may behave differently, and the flag lets the model learn that.

Filling a value is called **imputation**. A common recipe is: fill with the median and add the flag.

**One rule always applies.** Compute the fill value from the **training rows only**, store it, and reuse that same value for test data and for new data in production. If the test rows help choose the fill value, information about the test set leaks into training, and your scores look better than they really are.

> "Most models can't use blanks. You can drop rows, which loses data and can bias it, or impute: median is robust to outliers, and a missing-flag column keeps the signal that the value was absent. Fit the fill value on training data only."
