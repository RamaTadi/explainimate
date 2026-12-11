A **sample ratio mismatch** (SRM) is when the number of users in each group of an A/B test does not match the planned split. It is a sign the experiment itself is broken.

Why care: an SRM silently invalidates a result that may look great. "Your 50/50 split came out 53/47. What now?" is a common senior-level question.

**Example (illustrative).** A test plans 50% control (A), 50% treatment (B). After a week:

```text
A: 10,600 users    B: 9,400 users    (planned 10,000 each)
```

**Is it luck?** A **chi-square test** compares observed counts with the counts the plan expects:

```text
χ² = (10,600 − 10,000)²/10,000 + (9,400 − 10,000)²/10,000 = 36 + 36 = 72
p ≈ 2 × 10⁻¹⁷
```

A fair coin split of 20,000 users lands within about ±140 of 10,000 in 95% of tests. A 600-user gap essentially never happens by chance. Many teams flag an SRM when this p-value is below 0.001.

**Why it ruins the result.** The missing users are not missing at random. Suppose the new page loads slowly, and impatient users leave before they are logged. Group B now holds only the patient users; group A holds everyone. The groups are no longer alike, so the comparison is biased, in a direction you cannot know.

**What to do.** Do not read the metrics. Find the cause: a bug in assignment, a redirect that drops users, a logging problem or crash in one version, or bot filtering that treats the groups differently. Fix it, then re-run. Check for SRM automatically on every test.

**Guardrail metrics.** The SRM check is one kind of **guardrail**: a metric that must not get worse, even if the main metric wins. Others are page load time, error or crash rate, unsubscribes and revenue. If purchases rise but load time gets 40% worse, the change does not ship as it is.

> "A 53/47 split on large numbers is a sample ratio mismatch. I'd confirm it with a chi-square test, not trust the result, and debug assignment and logging before re-running. Guardrail metrics catch harm the primary metric would hide."
