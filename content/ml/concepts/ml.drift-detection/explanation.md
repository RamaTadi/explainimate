To detect data drift, you compare each feature's **live distribution** (this week's values) with its **training distribution**, turn the difference into one number, and alert when that number crosses a threshold.

Why care: "how would you monitor a model for drift?" needs a concrete answer: which number, which threshold, and what happens after the alert.

**PSI, the population stability index.** Split the feature into bins, for example transaction amounts under 20, 20 to 50, and so on. For each bin, take the share of training rows and the share of live rows. Then add up, over all bins:

(live share − training share) × ln(live share ÷ training share)

Each term is zero when the shares match and grows as they move apart. Illustrative numbers for five bins:

| bin | <20 | 20–50 | 50–100 | 100–200 | >200 |
|---|---|---|---|---|---|
| training | 10% | 20% | 30% | 25% | 15% |
| week 2 | 4% | 10% | 24% | 32% | 30% |

PSI comes to about 0.26. A common rule of thumb: below 0.1 means little change, 0.1 to 0.25 is worth watching, above 0.25 is a large shift. A week that matches training closely gives a PSI near 0.

**The KS (Kolmogorov–Smirnov) test.** Draw each distribution as a **cumulative curve**: for every value, the share of rows at or below it. The KS statistic is the **largest vertical gap** between the two curves, here 0.22. The test also gives a **p-value**: how likely a gap this big would be if nothing had changed.

**The trap with huge samples.** With millions of live rows, even a tiny, harmless shift gets a p-value near zero, so every feature alerts every day. Judge drift by the **size** of the gap (the PSI or KS value) with a threshold you have tuned, not by the p-value alone.

**After an alert,** investigate before retraining. Is it a real change in the world, a seasonal pattern, or a broken data pipeline? Check which features moved, and whether model performance moved too.

> "I compare each feature's live and training distributions with PSI, binned share differences weighted by their log ratio, or the KS statistic, the largest gap between cumulative curves. I alert on effect-size thresholds rather than p-values, since huge samples make tiny shifts significant, then investigate before retraining."
