**Choosing a metric** means deciding which number tells you a model is better. The right one comes from the business: what does each kind of mistake **cost**?

Why care: "cancer screening or spam filter: which metric?" is a classic interview question, and the graded part is the reasoning about cost.

**Two kinds of mistake.** A **false negative** (FN) is a miss: a real positive the model let through. A **false positive** (FP) is a false alarm. Recall punishes misses; precision punishes false alarms.

**Example.** Two models each see the same 10 real positives:

- Model A catches 9 and raises 40 false alarms: recall 90%, precision 18%.
- Model B catches 6 and raises 4 false alarms: recall 60%, precision 60%.

Which is better? It depends on the costs (illustrative numbers):

| | miss costs | false alarm costs | A's total | B's total |
|---|---|---|---|---|
| cancer screening | 100 | 1 | 1×100 + 40×1 = **140** | 4×100 + 4×1 = 404 |
| spam filter | 1 | 50 | 1×1 + 40×50 = 2,001 | 4×1 + 4×50 = **204** |

A missed cancer is far worse than an extra test, so the screen leans to **recall** and A wins. Hiding a real email is far worse than one more spam, so the filter leans to **precision** and B wins. Same models, opposite choice.

**In practice.**
- Often one side is a hard limit and you maximize the other: "recall at least 95%", or "precision at the number of alerts our reviewers can check each day", as in fraud alerting.
- If you can price both mistakes, minimize the total cost directly.
- For regression the same reasoning picks MAE when every unit of error costs the same, and RMSE when big misses hurt disproportionately.

**Offline metric vs business metric.** Precision or RMSE measured on test data is an **offline metric**: a stand-in for what the business wants, such as lives saved or revenue. A better offline score does not guarantee a better business result, so check that they move together, for example with an A/B test.

> I pick the metric from the cost of each mistake. When misses are expensive, as in cancer screening, I favour recall; when false alarms are expensive, as in spam filtering, precision. Then I check the metric tracks the real business goal.
