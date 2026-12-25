An **anomaly** (or outlier) is a data point that does not fit the normal pattern: a fraudulent payment, a failing machine, a broken sensor. **Anomaly detection** learns what normal looks like and flags what is far from it.

Why care: fraud and faults are rare, so you seldom have enough labelled examples to train a classifier. "How would you detect fraud with few labels?" is a common interview question.

**Method 1: z-score (one feature).** The **z-score** says how many standard deviations (the typical distance from the mean) a value is from the mean:

```text
z = (value - mean) / standard deviation

payments: mean 50, standard deviation 15   (illustrative)
payment 65   -> z = 1.0    normal
payment 128  -> z = 5.2    flag  (rule: |z| > 3)
```

If the values roughly follow a bell curve, almost all of them sit within 3 standard deviations, so |z| > 3 is a common flag. It is simple and explainable, but checks one feature at a time and assumes the bell shape.

**Method 2: isolation forest (many features).** Anomalies are **few and different**, so they are easy to separate from everything else. An isolation forest exploits that:
1. Pick a random feature and a random cut value, and split the data in two.
2. Keep cutting the side that holds the point, until the point is alone.
3. Count the cuts. A point far from the crowd is alone after one or two cuts. A point inside the crowd needs many.
4. Repeat with many random trees and average. **Fewer cuts means more anomalous.**

In the lesson's example, averaged over many random trees, the outlier needs about 1.7 cuts and a point in the crowd about 6.2.

**With few labels.**
- Train on unlabelled data; the method gives every case an anomaly score.
- Set the alert threshold by how many cases reviewers can check each day.
- Use the few labels you have to measure how many of the top alerts are real, and feed reviewers' verdicts back in.
- Expect false alarms: a big but legitimate purchase is odd too.

> "Anomaly detection models normal behaviour and flags what doesn't fit, so it works with few labels. A z-score flags values more than about 3 standard deviations out on one feature; an isolation forest flags points that random cuts isolate quickly. I tune the threshold to the review budget."
