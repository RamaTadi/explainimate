Changing an LLM app (a new prompt, a new model, new retrieval settings) can quietly break things that used to work. Safe teams pass every change through **two gates**: an offline regression suite, then a small live experiment with automatic rollback.

Why care: "How do you catch a prompt change breaking things?" and "Offline eval or online A/B test?" are common interview questions. The answer is: both, in that order.

**Gate 1: offline regression tests.** A **regression** is something that used to work and now fails. Keep a golden set: saved inputs with expected answers or grading rules. Run every change against it before shipping. If a case that passed before now fails, the change is blocked until you fix it or accept the trade-off on purpose.

**Why that is not enough.** The golden set is a small sample. Real users ask things nobody saved, so a change can pass offline and still hurt.

**Gate 2: a canary or A/B test online.** Send a small share of real traffic, say 10%, to the new version (the **canary**). The other 90% stays on the old version, the **control**. Compare live signals between the two groups:

- user feedback: thumbs-down rate, "regenerate" clicks, rephrased questions
- task outcomes: tickets resolved, hand-offs to a human
- cost and latency per answer

Set **guardrails** before you start: a limit for each key metric, such as "thumbs-down rate may not exceed 6%". If the canary crosses one, traffic switches back to the old version **automatically**, with no human in the loop at 3 a.m. If it stays healthy, ramp up: 10%, then 50%, then 100%, checking that differences are real and not noise.

**Close the loop.** Pull the conversations that went wrong in production, label them, and add them to the golden set. Next time, the offline gate catches that failure before any user sees it.

```python
# illustrative guardrail check, run every few minutes
if canary["thumbs_down_rate"] > 0.06:
    route_all_traffic_to("v1")      # automatic rollback
```

> I run every change through an offline regression suite built from real failures, then canary it to a small share of traffic and compare it with the control on feedback, task success, cost and latency. Guardrails trigger automatic rollback, and production failures become new test cases.
