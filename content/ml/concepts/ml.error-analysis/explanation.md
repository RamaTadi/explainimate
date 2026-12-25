**Error analysis** is the habit of looking at what your model gets wrong, sorting those mistakes by cause, and fixing the biggest cause first, instead of guessing.

Why care: "your model performs poorly, what do you do?" is one of the most common practical interview questions. A strong answer is a process, not a list of tricks.

**Step 1: two numbers first.** Compare training error with validation error, or look at the learning curves.
- Both high and close together: **high bias** (the model is too simple). More data will not help; try better features or a more flexible model.
- Training low, validation much higher: **high variance** (overfitting). Try more data, regularization or a simpler model.

**Step 2: read the mistakes.** Take a sample of about 100 misclassified validation examples. Look at each one and write down **why** it went wrong. Use the confusion matrix to decide whether you care more about the misses or the false alarms.

**Step 3: count the buckets** (illustrative fraud model, 12% validation error):

| cause | share of errors |
|---|---|
| new customers with no history | 40% |
| foreign-currency payments | 25% |
| other | 15% |
| tiny test payments | 10% |
| wrong labels | 10% |

**Step 4: fix the biggest bucket.** The share is also a **ceiling**: even fixing every new-customer error only cuts the error from 12% to about 7.2% (40% of 12% is 4.8 points). Cleaning all the wrong labels could gain at most 1.2 points. That tells you where an afternoon of work pays off: perhaps features that describe a new customer's device and first payments.

Repeat after each fix: the buckets change.

**Good offline, bad in production?** Run the same analysis on live mistakes and compare. A bucket that only shows up in production points to a difference between training and live data, such as **drift** (the world changed), a feature computed differently at serving time, or **data leakage** that made offline scores too good.

> "First check training versus validation error to tell bias from variance. Then read about 100 misclassified examples, tag each with a cause and count. Fix the biggest bucket first; its share caps how much that fix can help."
