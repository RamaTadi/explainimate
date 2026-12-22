**Observability** means your LLM app records enough about every request that you can explain afterwards **what happened, how long it took and what it cost**.

Why care: "What do you log for an LLM app?" is a common question. A user says "the answer was wrong and slow"; without records you can only guess.

**Three words.**
- A **log** is one recorded event, such as "LLM call finished".
- A **trace** follows **one request** through the whole app.
- A **span** is one timed step inside a trace: retrieval, prompt building, the LLM call, a safety check. Spans nest inside the trace like rows on a timeline.

**One traced request** (illustrative numbers):

| span | time | what it records |
|---|---|---|
| retrieval | 140 ms | query, document ids found, their scores |
| prompt build | 15 ms | template name and version |
| LLM call | 1,920 ms | model, 2,000 tokens in, 300 out, cost, finish reason |
| safety check | 50 ms | passed or blocked |

```python
cost = 2000 * 3 / 1e6 + 300 * 15 / 1e6   # illustrative $ per million tokens
print(round(cost, 4))                      # 0.0105 dollars for this request
```

**How a trace finds the bug.** The answer was slow: the LLM span took most of the time. The answer was wrong: the retrieval span shows it found the shipping page for a refund question. So you fix **search**, not the prompt or the model. Without spans you would guess.

**Monitoring** adds up spans across all requests into **metrics** (numbers tracked over time) on a dashboard:
- **latency**, especially **p95**: the time that 95% of requests beat, so slow outliers show up;
- **error rate**, including timeouts and rate-limit errors;
- **tokens and cost** per day and per feature;
- **quality signals**: thumbs-down rate, retries, answers blocked by safety checks.

**Alerts** fire when a metric crosses a line, such as cost doubling overnight.

**What to log with every request:** inputs and outputs, model and prompt version, retrieved document ids, tokens, cost, latency, errors and user feedback. Then two cautions: **remove personal data** before storing (redaction), and control who can read the logs.

> Log every request as a trace of spans: retrieval, prompt, LLM call, each with inputs, outputs, latency, tokens, cost and the model and prompt version. Aggregate them into monitored metrics such as p95 latency, error rate, cost and thumbs-down rate, with alerts, and redact personal data.
