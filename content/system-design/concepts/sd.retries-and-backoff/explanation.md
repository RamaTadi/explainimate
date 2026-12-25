A **retry** sends a failed request again. Done carelessly, retries turn a short outage into a long one. **Exponential backoff** with **jitter** is how you retry safely.

Why care: "what is exponential backoff?" and "what is a retry storm?" are standard interview questions.

**Why retry at all.** Many failures are **transient**: a brief network blip, a server that is busy for a moment, a timeout. Waiting a little and trying again often succeeds, so the user never sees an error.

**The retry storm.** A service goes down for 3 seconds and 1,000 clients fail at the same moment. If each retries every second, the retries alone are several times what the service can handle once it comes back. It keeps failing, the clients keep retrying, and the outage feeds itself.

**Exponential backoff.** Double the wait after each failure: 1 s, 2 s, 4 s, 8 s. Clients send far fewer retries while the service is struggling. But clients that failed together also wait the same times, so their retries still arrive together in spikes.

**Jitter.** Multiply each wait by a random factor. Clients that failed at the same instant now retry at different moments, and the load spreads out.

```python
for attempt in range(5):
    try:
        return call_service()
    except TransientError:               # timeout, 503, 429
        backoff = min(30, 2 ** attempt)  # 1, 2, 4, 8, 16 s
        time.sleep(backoff * random.uniform(0.5, 1.5))
raise GaveUp()
```

**Rules for safe retries.**
- **Retry only transient errors.** A "400 bad request" will fail the same way every time.
- **Retry only what is safe to repeat.** A timeout does not mean the call failed, so a retried payment could charge twice unless it is **idempotent** (safe to repeat), for example by sending an idempotency key.
- **Cap it.** Limit both the number of attempts and the longest wait, then fail with a clear error.
- **Retry at one layer.** If three layers each try 3 times, one user click becomes 27 calls to the struggling service.

> I retry only transient failures, with exponential backoff so waits grow 1, 2, 4 seconds, plus random jitter so clients don't retry in lockstep. I cap attempts, retry only idempotent calls, and retry at one layer, otherwise retries become a storm.
