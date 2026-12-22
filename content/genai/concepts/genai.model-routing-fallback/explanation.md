**Routing** means choosing, per request, which model answers it. **Fallbacks** mean having a backup ready when the chosen model fails.

Why care: "How would you route between a small and a large model?" and "How do you survive a provider outage?" are standard senior questions on cost and reliability.

**Why route.** Most traffic is easy ("What are your opening hours?"). A few requests are hard ("Compare these two contracts and list the risks"). Sending everything to the large model wastes money and time.

```python
easy, hard = 0.8, 0.2            # share of traffic (illustrative)
small, large = 1, 10             # relative cost per request
print(easy * small + hard * large)   # 2.8 instead of 10: 72% cheaper
```

**Three ways to route.**
- **Rules**: length, keywords, which feature of the app sent it.
- **A classifier**: a small, cheap model trained to label a request easy or hard.
- **A cascade**: try the small model first, run a check on its answer (valid format, passes a verifier, says it is confident), and **escalate** to the large model only when the check fails.

**Fallbacks.** Retries with backoff handle a brief error. A real outage needs a **fallback chain**: primary model → same model at a second provider → a different model → a polite error.

A **circuit breaker** stops wasted waiting. After many failures in a row it "opens": requests skip the broken provider and go straight to the backup. Every so often it lets one test request through, and "closes" again once that succeeds.

**What goes wrong.**
- The backup model **behaves differently**: a prompt tuned for one model can break the output format of another. Test every prompt on every model in the chain.
- The router makes mistakes. A hard question sent to the small model gives a confident, poor answer. Measure quality **per route** on an evaluation set (a fixed list of test questions with good answers).
- Log which route and which model answered each request, so quality and cost can be traced.

> Route easy requests to a small model and hard ones to a large one, by rules, a classifier or a cascade that escalates on a failed check. For outages, use retries, a circuit breaker and a fallback chain, and test every prompt on every model in it.
