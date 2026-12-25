**Naive Bayes** is a classifier built directly on Bayes' rule. For each class it starts from how common that class is, multiplies in how likely each feature is for that class, and predicts the class with the bigger result.

Why care: it is the classic spam filter, a fast baseline for any text task, and "why is it called naive?" is a common fresher question.

**Example.** Is the email "free money tomorrow" spam? From training emails we count (illustrative numbers):

```text
                 spam    not spam
prior            0.40    0.60
P(free | ..)     0.20    0.02
P(money | ..)    0.10    0.03
P(tomorrow | ..) 0.02    0.05
product          0.00016 0.000018
```

0.00016 / (0.00016 + 0.000018) ≈ 0.90, so the email is **90% likely spam**.

**How it works.**
1. Bayes' rule says P(spam | words) is proportional to P(spam) × P(words | spam). The same holds for "not spam".
2. The **prior** P(spam) is the share of training emails that are spam.
3. P(words | spam) for a whole email can't be counted directly: that exact email never appeared before. So the model assumes the words are **independent once you know the class**. Then the likelihood is a product of per-word likelihoods, each learned by simple counting.
4. Multiply in one factor per word. "free" pushes the spam score up; "tomorrow", common in normal mail, pulls it back. The bigger product wins. Dividing by the sum turns the products into probabilities, because P(words) is the same for both classes.

**Why "naive".** Words are not really independent: "free" and "money" often appear together. The model ignores that and also ignores word order. Its probabilities come out too extreme, but the winning class is often still right. In exchange it is very fast and needs little data.

**Two practical fixes.**
- A word never seen in spam gets a likelihood of 0 and wipes out the whole product. **Smoothing** adds a small count, often 1, to every word.
- Multiplying hundreds of tiny numbers underflows to 0 on a computer. Implementations add log-probabilities instead.

> "Naive Bayes multiplies each class's prior by the likelihood of every feature given that class and picks the larger product. It is naive because it assumes features are independent given the class; that is wrong but fast, and it works well for spam and text."
