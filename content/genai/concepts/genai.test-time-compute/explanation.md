**Test-time compute** means making a model answer better by letting it do **more work at the moment it answers** ("test time"), instead of training a bigger model.

Why care: "What is test-time compute?" and "Best-of-n with a verifier or a longer chain of thought?" are common senior questions about trading money and latency for accuracy.

**Two ways to spend it.**

1. **Think longer.** Let one chain of thought run for more tokens, as a reasoning model does. It can catch and fix its own mistakes, but the tokens come one after another, so waiting time grows with length.
2. **Best-of-n.** Sample n separate answers at a temperature above 0, then let a **verifier** pick the best one. A verifier is anything that scores how likely an answer is correct: unit tests for code, a calculator check, or a trained scoring model.

**Best-of-n example** (illustrative): "Write `is_prime(n)`."

```python
passed = {"cand 1": 2, "cand 2": 5, "cand 3": 3, "cand 4": 4}   # of 5 unit tests
best = max(passed, key=passed.get)
print(best)   # cand 2
```

Self-consistency is a special case: there the "verifier" is a majority vote, which only works when answers can be compared exactly. A real verifier also works for code and free text.

**How accuracy grows.** More samples or more thinking tokens raise accuracy, but each doubling buys less than the last: **diminishing returns**. Cost grows in a straight line with n.

**The verifier is the ceiling.** Best-of-n is only as good as its judge. If the scoring model can be fooled by a confident wrong answer, bigger n just finds more convincing wrong answers.

**Choosing.**
- Longer thinking: no verifier needed and it can self-correct, but it is sequential, so slower.
- Best-of-n: samples run **in parallel**, so latency stays low, but you need a trustworthy verifier and pay for all n.
- Spend adaptively: easy questions get one quick answer; hard or high-stakes ones get more compute.

> Test-time compute trades extra inference cost for accuracy: think longer in one chain, or sample n answers and let a verifier choose. Gains shrink as you spend more, and best-of-n is capped by how trustworthy its verifier is.
