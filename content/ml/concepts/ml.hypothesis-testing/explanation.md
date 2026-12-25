A **hypothesis test** asks one question: if nothing interesting were going on, how surprising would this data be?

Why care: every A/B test result, and many interview questions ("what does a p-value mean?"), rest on this idea. Most people state it wrong.

**Example.** A coin is flipped 100 times and lands heads 62 times. Is it rigged?

1. State the **null hypothesis** (H0), the boring explanation: the coin is fair, 50% heads. The **alternative hypothesis** (H1): it is not fair.
2. Assume H0 is true and work out how often each result would appear. A fair coin gives about 50 heads; counts far from 50 are rare. This is the **null distribution**.
3. Add up the chance of every result **at least as extreme** as what you saw: 62 or more heads, or 38 or fewer. That total is the **p-value**, here about 0.021.

```text
p-value = P(data at least this extreme | H0 true) ≈ 0.021
```

**What it means.** If the coin were fair, a result this extreme would show up about 2% of the time. It is **not** the probability that the coin is fair.

**Deciding.** Before looking, pick a threshold **α (alpha)**, usually 0.05. If p < α, reject H0 and call the result **significant**. Here 0.021 < 0.05, so we reject "fair".

**Two ways to be wrong.**

| | H0 really true | H0 really false |
|---|---|---|
| reject H0 | **Type I error** (false alarm), rate α | correct |
| keep H0 | correct | **Type II error** (miss), rate β |

**Power** = 1 − β: the chance the test catches an effect that is really there. If the coin truly lands heads 60% of the time, 100 flips catch it only about 46% of the time; 400 flips catch it about 98% of the time. Power grows with more data and with bigger effects. A non-significant result from a small, low-power test does not prove there is no effect.

> "A p-value is the probability of seeing data at least this extreme if the null hypothesis were true, not the probability the null is true. We reject when p is below α, our accepted false-alarm rate. Power is the chance of detecting a real effect; it rises with sample size."
