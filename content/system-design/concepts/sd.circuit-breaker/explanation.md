A **circuit breaker** stops calling a service that keeps failing, answers callers immediately instead, and checks now and then whether the service has recovered.

Why care: "what is a circuit breaker?" and "what are its states?" are standard interview questions, and breakers are how one sick service is kept from dragging down its callers.

**The problem.** The recommendations service is failing. Every call waits for its timeout, then fails. Callers' threads pile up waiting, and retries send even more traffic to a service that is already struggling, so it cannot recover.

**Three states.** The name comes from an electrical breaker: a closed circuit lets current flow, an open one does not.

- **Closed**: normal. Requests pass through, and the breaker counts recent failures.
- **Open**: when failures cross a threshold, say 5 in a row, the breaker **trips**. Now every request **fails fast**: it gets an error or a **fallback** (a simpler answer, such as hiding the recommendations panel) at once, without calling the service. The service gets a break from traffic.
- **Half-open**: after a cool-down, say 30 seconds, the breaker lets **one trial request** through. If it succeeds, the breaker closes and resets the count. If it fails, the breaker opens again for another cool-down.

```python
def call(breaker, request):
    if breaker.state == "open" and not breaker.cool_down_over():
        return fallback()            # fail fast, no network call
    try:
        result = send(request)       # closed, or the half-open trial
        breaker.record_success()     # -> closed, count reset
        return result
    except (Timeout, ServerError):
        breaker.record_failure()     # may trip -> open
        return fallback()
```

**Breakers and retries.** They work together. **Retries** ride out a brief blip. A breaker notices that the failure is not brief and stops the retrying, which protects both sides.

**Choosing the settings.** The threshold should ignore the occasional error but react to a real outage, so many breakers use a failure **rate** over a recent window rather than a count. The cool-down should give the service time to recover. Use one breaker per dependency, so one bad service does not block calls to healthy ones.

> A circuit breaker counts failures to a dependency. Past a threshold it opens and fails fast, so callers stay responsive and the service can recover. After a cool-down it goes half-open, lets one trial request through, and closes again if it succeeds.
