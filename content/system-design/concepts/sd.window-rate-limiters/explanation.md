A **window limiter** counts how many requests a client made in a time window, say one minute, and rejects requests over the limit. The question is where the window starts.

Why care: the simplest version has a well-known hole, and interviewers like to ask about it.

**Fixed window.** Keep one counter per client per clock minute. The counter for 12:00 covers 12:00:00 to 12:00:59, then a fresh counter starts at 12:01:00.

```python
def fixed_allow(client, now, limit=5):
    key = (client, now // 60)   # which clock minute
    counts[key] += 1
    return counts[key] <= limit
```

It is cheap: one number per client. But look at the **edge**. With a limit of 5 per minute, a client sends 5 requests at 12:00:58: all allowed. At 12:01:01 it sends 5 more. A new minute started, the counter reset, so all 5 pass. That is **10 requests in 3 seconds**, twice the limit.

**Sliding window log.** Measure the window back from *now*: "how many requests in the last 60 seconds?" Store a timestamp for each allowed request, drop those older than 60 seconds, and count the rest.

```python
def sliding_allow(log, now, limit=5, window=60):
    while log and log[0] <= now - window:
        log.popleft()             # forget old requests
    if len(log) < limit:
        log.append(now)
        return True
    return False
```

At 12:01:01 the last 60 seconds still hold the 5 requests from 12:00:58, so the second burst is rejected. There is no boundary to exploit. The cost: one stored timestamp per request, so memory grows with the limit.

**Sliding window counter.** A middle ground keeps only two counters: the previous minute and the current one. It estimates the rolling count as the previous count, weighted by how much of the previous minute still falls inside the last 60 seconds, plus the current count. Cheap and usually close, but an approximation, because it assumes the previous minute's requests were evenly spread.

Rule of thumb: fixed window when cheap and roughly right is enough; sliding window when edge bursts matter.

> A fixed window resets at each boundary, so a client can send a full limit just before and just after it: double the limit. A sliding window counts the last N seconds from now: exact with a log of timestamps, or approximate with two weighted counters.
