**Multiple comparisons** is the problem of running many significance tests at once: the more you test, the more "significant" results you get by pure luck.

Why care: experiment dashboards show dozens of metrics. "You tested 20 metrics and one is significant. Is it real?" is a favourite interview question.

**Example (simulated).** A new homepage changes nothing at all. We still test 20 metrics, each at α = 0.05. One of them, time on page, comes out at p = 0.014. Significant?

**Why it happens.** α = 0.05 means each test, on its own, has a 5% chance of a false alarm when nothing is going on. With 20 independent tests:

```text
expected false winners      = 20 × 0.05 = 1
P(at least one false winner) = 1 − 0.95^20 ≈ 0.64
```

So one lonely winner among 20 metrics is exactly what pure noise looks like.

**Fix 1: Bonferroni correction.** Divide α by the number of tests. With 20 tests the threshold becomes 0.05 / 20 = **0.0025**. Time on page (0.014) no longer passes. This keeps the chance of **any** false winner at about 5%. The cost: it is strict, so real but modest effects get missed.

**Fix 2: control the false discovery rate (FDR).** The **false discovery rate** is the share of your "significant" results that are actually false. The **Benjamini–Hochberg** method sorts the p-values and uses a threshold that grows with each p-value's rank. It accepts that a few flagged results may be false in exchange for finding more real ones. It suits exploring many metrics or many segments.

**In practice.**
- Name **one primary metric** before the test and make the ship decision on it.
- Treat the other metrics as **guardrails** (things that must not get worse) or as ideas for the next test.
- Correct for the number of tests, including slicing by country, device or week.
- Re-run a surprising winner before trusting it.

> "With 20 metrics at 5%, about one will look significant by chance, so a lone winner is weak evidence. I'd pre-register one primary metric, and correct for multiple tests: Bonferroni to limit any false positive, or false-discovery-rate control when exploring many metrics."
