Once a system runs in production, you need to see inside it. There are three standard views, and each answers a different question: **logs** say *why*, **metrics** say *whether*, **traces** say *where*.

**Why care:** "a checkout request is slow and it passes through ten services; how do you find out why?" is a classic interview question. The answer uses all three views.

**Logs: records of single events.** Each service writes timestamped lines as things happen:

```
10:02:07.120 gateway   POST /checkout user=42
10:02:07.620 orders    stock reserved
10:02:08.720 payments  WARN bank timeout, retrying
10:02:10.320 gateway   POST /checkout 200 in 3200 ms
```

Logs carry the richest detail. But they are bulky, and each service keeps its own, so linking the lines of one request across services is hard.

**Metrics: numbers over time.** A metric is a measurement aggregated every few seconds: requests per second, error rate, latency. Latency is often shown as **p95**, the time that 95% of requests beat. A graph of p95 checkout latency jumps at 10:02. Metrics are cheap to store and perfect for dashboards and alerts. But a metric only says *something is slow*, not which request or why.

**Traces: one request's journey.** A **trace** follows a single request through every service. Each step is a **span**: a named piece of work with a start time and a duration. Drawn as a waterfall, the trace of one slow checkout shows:

```
gateway    |================================| 3.2 s
orders      |==============================|  3.0 s
inventory    |===|                            0.3 s
payments         |========================|   2.4 s
```

Payments takes 2.4 of the 3.2 seconds. That is where to look.

**Using them together:**

1. A **metric** alert fires: p95 checkout latency is up.
2. A **trace** of a slow checkout shows payments is the slow hop.
3. The payments **logs** for that request explain it: the bank timed out and was retried.

(All numbers here are illustrative.)

> Logs are detailed event records, metrics are cheap numbers over time, traces follow one request across services. Metrics tell you something is wrong, traces show where, logs explain why.
