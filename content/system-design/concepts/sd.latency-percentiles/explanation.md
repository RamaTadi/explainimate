A **latency percentile** tells you how slow a request is for a given share of users. **p99 = 300 ms** means 99% of requests finished in 300 ms or less, and 1 in 100 took longer. Latency is the time from sending a request to receiving the response.

**Why care:** the average response time can look healthy while real users wait seconds.

**A tiny example.** Ten requests, latencies in milliseconds (ms):

```text
41 38 45 40 900 39 44 43 40 42
average = 127 ms      # describes nobody
sorted:  38 39 40 40 41 42 43 44 45 900
p50 = 41 ms           # half the requests were this fast or faster
p90 = 45 ms           # 9 of 10 were this fast or faster
slowest = 900 ms      # the tail
```

**How a percentile is computed.** Sort the latencies of a time window. The value at the 50% position is **p50**, also called the median. The value at the 95% position is p95, and at the 99% position p99. The slow end of the sorted list is called the **tail**.

**Why the average misleads.** Latency is lopsided: most requests are fast and a few are very slow. Nine requests near 40 ms and one at 900 ms average to 127 ms, a time no request actually had.

**Why the tail matters more than it looks.**
- A busy user makes hundreds of requests a day, so they will meet the p99 often.
- One page usually waits on many backend calls. If a page makes 100 calls, each slow 1% of the time, then 1 − 0.99¹⁰⁰ ≈ 63% of page loads include at least one slow call. The page is as slow as its slowest call.

**Rules of thumb.**
- Watch p50 for the typical experience and p95 or p99 for the tail. Write targets as "p99 under 300 ms".
- Percentiles cannot be averaged. The p99 of two servers is not the mean of their p99s. Combine the raw measurements or their histograms, then compute again.

> p99 is the latency that 99% of requests beat. Track percentiles, not the average, because latency is skewed: the mean hides the slow tail, and pages that fan out to many calls hit the tail far more than 1% of the time.
