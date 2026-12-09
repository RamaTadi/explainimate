A random train/test split quietly assumes your rows are **i.i.d.**: independent and identically distributed. **Independent** means one row tells you nothing about another. **Identically distributed** means every row is drawn from the same population. When that holds, any random slice of the data looks like any other, so a shuffled split gives a fair test.

Why care: much real data is not i.i.d., and a shuffled split then reports a score that production will never match. "Why not shuffle time-series data before splitting?" is a common interview question.

**The example.** Twenty days of shop sales. Today's sales are close to yesterday's, and the trend keeps rising. Shuffle and pick four random test days, say days 4, 9, 13 and 18:
- Day 13 sits between training days 12 and 14, so the model can almost read off the answer.
- Days 19 and 20, the future, are in the training set.

The test score looks great. But in real use you predict tomorrow, with no neighbours from the future. Information the model would not have in real use has leaked into training. This is called **leakage**.

**The fix: split by time.** Pick a cut-off date. Everything before it trains the model; everything after tests it.

```python
cutoff = pd.Timestamp("2026-01-17")
train = df[df["date"] < cutoff]   # the past: 16 days
test = df[df["date"] >= cutoff]   # the future: 4 days
```

Now the test copies production: the model predicts days it has never seen, after all the days it learned from. Expect a worse score than the shuffled one. That worse score is the honest one.

If you also need a validation set for tuning, cut twice, still in time order: oldest block trains, next block validates, newest block tests.

**Other ways rows are related.** Several rows from one customer, patient or device are not independent either. If the same customer appears in both train and test, the model is graded on people it already knows. Keep each group entirely on one side of the split.

> "A random split assumes i.i.d. rows. Time-series rows depend on their neighbours and drift over time, so shuffling leaks the future into training and inflates the score. I split by a cut-off date, train on the past and test on the future, and keep related rows like one user's on the same side."
