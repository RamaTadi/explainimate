**Bayes' rule** turns a probability you can measure into the one you actually want. You usually know how often the evidence shows up when a cause is present, P(evidence | cause). You want how likely the cause is now that you have seen the evidence, P(cause | evidence).

Why care: "state Bayes' theorem and work the rare-disease example" is a classic fresher question, and the same rule sits under naive Bayes and every model that outputs P(class | features).

**The rule.**

```text
P(A | B) = P(B | A) × P(A) / P(B)
posterior = likelihood × prior / evidence
```

- The **prior** P(A) is how likely A was before seeing anything.
- The **likelihood** P(B | A) is how often the evidence B appears when A is true.
- The evidence P(B) is how often B appears at all.
- The **posterior** P(A | B) is the updated belief after seeing B.

**Example.** A disease affects 1% of people. A test catches 90% of sick people, but also wrongly flags 9% of healthy people. You test positive. Count it in 1,000 people:

```text
sick:     10 people  -> 9 test positive (true alarms)
healthy: 990 people  -> 89 test positive (false alarms)
P(sick | positive) = 9 / (9 + 89) = 9 / 98 ≈ 9%
```

The formula gives the same: 0.9 × 0.01 / 0.098 ≈ 0.092. The 0.098 is the overall chance of a positive test: 0.9 × 0.01 + 0.09 × 0.99.

**Why it is so low.** The test is good, but the disease is rare. The healthy group is 99 times larger than the sick group, so even a small false-alarm rate there produces far more positives than the sick group does. Forgetting the prior like this is called **base-rate neglect**.

**Updating again.** The posterior becomes the new prior. A second independent positive test, starting from 9%, lifts the chance to about 50%.

**In machine learning.** A classifier wants P(class | features). Data often tells you P(features | class) and how common each class is. Bayes' rule connects the two, which is exactly what naive Bayes does.

> "Bayes' rule: P(A | B) = P(B | A) × P(A) / P(B), posterior equals likelihood times prior over evidence. With a rare disease, false positives from the large healthy group swamp the true ones, so a positive test may mean only about 9%."
