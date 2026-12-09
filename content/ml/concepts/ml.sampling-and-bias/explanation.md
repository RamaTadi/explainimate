A model can only learn from the rows you give it. **Sampling bias**, also called **selection bias**, is when the way those rows were collected makes them unlike the people or cases the model will actually serve.

Why care: it is a common reason a model that scored well offline fails in production, and a common way models end up unfair to one group.

**Two words first.** The **population** is everything the model will be used on, for example every adult in a city. The **sample** is the rows you actually collected.

**The example.** You want to predict weekly exercise hours for a whole city, where 30% of people go to a gym. To save time, you survey people at a gym. Your sample is 90% gym-goers. Train on it and use the model on the city (illustrative numbers):

| group | share of city | share of sample | average error |
|---|---|---|---|
| gym-goers | 30% | 90% | 1.0 h |
| others | 70% | 10% | 4.5 h |

The model learned mostly from gym-goers, so most of the city gets bad predictions.

**Why your test score will not warn you.** A random train/test split of a biased sample gives a test set with the same bias. It is also 90% gym-goers, so the overall score looks fine. The bias is in the data before the split.

**Common forms.**
- Convenience: you collect where it is easy, like the gym survey.
- Non-response: only some kinds of people answer.
- Survivorship: you only see cases that made it through, such as customers who did not leave.
- Old data: last year's users differ from this year's.

**How an experienced engineer checks.**
- Compare group shares in the training data with production data.
- Report error for each important group, not one overall number.
- Ask how the rows were collected and who could not have appeared.

**Fixes.** Collect data from the missing group. Sample on purpose so each group appears in its true share. Or give under-represented rows more weight in training.

> "Sampling bias is when training data doesn't represent the population the model serves, so it does well on the over-sampled group and badly on the rest. A random split won't reveal it; I compare data to production and measure error per group."
