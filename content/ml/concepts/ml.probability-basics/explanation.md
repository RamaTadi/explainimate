A **probability** is a number from 0 (never) to 1 (always) that says how often an event happens in the long run. P(heads) = 0.5 means that over many fair coin tosses, about half land heads.

Why care: models in machine learning (ML) output probabilities ("92% spam"), and interviews open with "what is probability?", "independent vs mutually exclusive?" and "what is conditional probability?"

**Long-run frequency.** Short runs are noisy; long runs settle:

```python
import random
random.seed(7)
tosses = [random.random() < 0.5 for _ in range(10_000)]
for n in [10, 100, 10_000]:
    print(n, sum(tosses[:n]) / n)
# 10 0.7
# 100 0.54
# 10000 0.503
```

When outcomes are equally likely, probability is favourable outcomes divided by all outcomes. A die has 6 faces, so P(6) = 1/6.

**Two rules for combining events.**

- **Mutually exclusive** events cannot happen together: one roll cannot be both 1 and 2. Then P(A or B) = P(A) + P(B) = 1/6 + 1/6 = 2/6.
- **Independent** events do not influence each other: the first coin does not change the second. Then P(A and B) = P(A) × P(B), so two heads is 1/2 × 1/2 = 1/4.

These are different ideas. Exclusive events are actually strongly dependent: if one happens, you know the other did not.

**Conditional probability.** P(A | B), read "A given B", is the chance of A once you know B happened. Knowing B shrinks the set of possible outcomes. If a die roll is even, only 2, 4 and 6 remain, so P(6 | even) = 1/3, not 1/6. The general rule is

P(A | B) = P(A and B) / P(B) = (1/6) / (3/6) = 1/3.

A classifier's output is a conditional probability: P(spam | this email's words). Watch the direction: P(spam | contains "free") is not the same as P(contains "free" | spam). Mixing them up is a classic mistake.

> Probability is the long-run fraction of times an event happens, between 0 and 1. Mutually exclusive events can't co-occur, so probabilities add; independent events don't affect each other, so they multiply. P(A | B) is A's probability once B is known.
